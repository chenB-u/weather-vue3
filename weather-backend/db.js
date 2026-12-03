const { createClient } = require('@supabase/supabase-js')

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

function toCamelCase(obj) {
  if (!obj) return obj
  const result = {}
  for (const key in obj) {
    const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())
    result[camelKey] = obj[key]
  }
  return result
}
const db = {
  // 创建会话
  async createSession() {
    // 生成随机会话ID
    const sessionId = require('crypto').randomUUID()
    //生成创建时的时间
    const now = new Date().toISOString()
    if (!sessionId || !now) {
      throw new Error('创建会话参数异常');
    }
    // 插入会话到数据库
    await supabase.from('sessions').insert({
      session_id: sessionId,
      title: '新对话',
      created_at: now,
      updated_at: now
    }).throwOnError()
    return sessionId
  },
  // 获取会话消息
  async getSessionMessages(sessionId) {
    if (!sessionId) {
      console.error('获取历史消息失败：sessionId不能为空');
      return []; // 返回空数组，不影响前端显示
    }
    // 从数据库获取会话消息
    const { data } = await supabase
      .from('messages')
      .select('role,content')
      .eq('session_id', sessionId)
      .order('created_at')
      .throwOnError()
    return data
  },
  // 添加会话消息
  async addMessage(sessionId, role, content) {
    if (!sessionId || !role || !content) {
      console.error('addMessage参数异常:', { sessionId, role, content })
      return
    }
    //生成当前时间为更新时间
    const now = new Date().toISOString()
    // 插入消息到数据库
    await supabase.from('messages').insert({
      session_id: sessionId,
      role,
      content,
      created_at: now
    }).throwOnError()
    // 对话框更新时间
    await supabase.from('sessions').update({ updated_at: now }).eq('session_id', sessionId).throwOnError()
  },
  // 获取会话列表（含最后一条消息预览）
  async getSessionList() {
    // 从数据库获取会话列表（含最后一条消息预览）
    const { data } = await supabase
      .from('sessions')
      .select('session_id,title,created_at,updated_at,messages(id,content,role)')
      .order('updated_at', { ascending: false })
      .order('id', { referencedTable: 'messages', ascending: false })
      .limit(1, { referencedTable: 'messages' })
      .throwOnError()
    return data.map(session => {
      const latestMessage = session.messages[0]
      return toCamelCase({
        session_id: session.session_id,
        title: session.title,
        created_at: session.created_at,
        updated_at: session.updated_at,
        last_message: latestMessage?.content ?? null,
        last_role: latestMessage?.role ?? null
      })
    })
  },
  // 删除会话及其所有消息（外键级联删除）
  async deleteSession(sessionId) {
    if (!sessionId) {
      throw new Error('删除会话参数异常：sessionId不能为空')
    }
    await supabase.from('sessions').delete().eq('session_id', sessionId).throwOnError()
  },
  // 根据第一条用户消息自动生成标题
  async autoGenerateTitle(sessionId) {
    if (!sessionId) return
    const { data } = await supabase
      .from('messages')
      .select('content')
      .eq('session_id', sessionId)
      .eq('role', 'user')
      .order('created_at')
      .limit(1)
      .throwOnError()
    if (data.length > 0 && data[0].content) {
      const userMessage = data[0].content
      try {
        const axios = require('axios')
        const DOUBAO_API_KEY = process.env.DOUBAO_API_KEY
        const DOUBAO_API_URL = 'https://ark.cn-beijing.volces.com/api/v3/chat/completions'
        const DOUBAO_MODEL_ID = 'doubao-seed-2-0-pro-260215'

        const response = await axios({
          method: 'POST',
          url: DOUBAO_API_URL,
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${DOUBAO_API_KEY}`
          },
          data: {
            model: DOUBAO_MODEL_ID,
            messages: [
              {
                role: 'system',
                content: `你是一个标题生成助手。根据用户输入生成简短标题。
                        示例：
                        输入：今天没有下雨，天气预报一点都不准 → 输出：今日天气吐槽
                        输入：北京明天会下雨吗 → 输出：北京明日天气
                        输入：我想知道上海下周的温度 → 输出：上海下周气温

                        规则：只输出标题，不超过10个字。`

              },
              {
                role: 'user',
                content: userMessage
              }
            ],
            temperature: 0.5
          }
        })
        const title = response.data.choices[0].message.content.trim()
        console.log('AI生成的标题:', title, '原始用户消息:', userMessage)
        if (title) {
          const now = new Date().toISOString()
          await supabase.from('sessions').update({ title, updated_at: now }).eq('session_id', sessionId).throwOnError()
        }
      } catch (error) {
        console.error('自动生成标题失败:', error)
      }
    }
  }
}
module.exports = db