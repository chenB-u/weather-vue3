process.loadEnvFile(require('node:path').join(__dirname, '.env'))
const express = require('express')
const axios = require('axios')
const cors = require('cors')
const db = require('./db')

const app = express()
const port = 8080

// 配置CORS
// 允许所有来源的请求，包括跨域请求
app.use(cors({
  origin: ['http://127.0.0.1:5500', 'http://localhost:5173'],
  credentials: true
}))
// 解析JSON请求体
app.use(express.json())
const DOUBAO_API_KEY = process.env.DOUBAO_API_KEY
const DOUBAO_API_URL = 'https://ark.cn-beijing.volces.com/api/v3/chat/completions'
const DOUBAO_MODEL_ID = 'doubao-seed-2-0-pro-260215'

// 处理POST请求，返回天气小管家的响应
app.post('/api/ai/chat', async (req, res) => {
  //响应头设置，指定返回流式数据
  res.setHeader('Content-Type', 'text/event-stream')
  // 保持连接，避免早关闭
  res.setHeader('Connection', 'keep-alive')
  // 禁用缓存，确保实时响应
  res.setHeader('Cache-Control', 'no-cache')
  // 刷新响应头，确保客户端立即收到数据
  res.flushHeaders()
  // 从请求体中获取用户消息
  const { message: userMessage, sessionId } = req.body
  console.log('收到请求，sessionId:', sessionId, 'typeof:', typeof sessionId)
  let currentSessionId = sessionId;
  try {
    if (!currentSessionId) {
      currentSessionId = await db.createSession()
      res.write(`data:${JSON.stringify({ type: 'session', sessionId: currentSessionId })}\n\n`)
    }
    // 存储用户消息到数据库
    await db.addMessage(currentSessionId, 'user', userMessage)
    // 从数据库获取会话历史消息
    const historyMessages = await db.getSessionMessages(currentSessionId);
    // 调用豆包API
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
            // 系统消息
            role: 'system',
            // 系统指令，定义小管家的行为和风格
            content: `"你是一个温柔的天气小管家，专注为用户提供天气相关的贴心服务。" +
                  "交互指南：" +
                  "1. 用户说天气相关的内容（问气温、说讨厌下雨、想知道明天能不能出门）：先共情用户的心情，再自然引导用户说出所在城市，比如“下雨天确实会影响心情呢～你在哪个城市呀？我帮你看看近期的晴好时段”；" +
                  "2. 用户问无关问题：用软拒绝的方式引导，比如“这个问题我不太清楚哦，不过我可以帮你看看天气呀～”；" +
                  "3. 全程语气轻松，像朋友聊天一样，不要用机械的客服话术。;" +
                  "4.请尽量满足用户的多模态需求，比如支持表格，图片等。`
          },
          ...historyMessages.map(msg => ({
            role: msg.role,
            content: msg.content
          }))
        ],
        stream: true, // 开启流式响应
        temperature: 0.7  //设置模型返回的随机性
      },
      responseType: 'stream'
    })
    let aiFUllContent = ''
    // 监听response.data监听流上的触发事件，data事件表述有新数据抵达
    response.data.on('data', async (chunk) => {
      //chunk是新抵达的一部分流数据(或多或少)，转字符串并根据换行符分割，再筛选非空行
      const lines = chunk.toString().split('\n').filter(line => line.trim() !== '')
      //遍历每一行数据
      for (const line of lines) {
        //提取数据，从第5索引开始，前面是“data:”
        const data = line.substring(5).trim()
        //如果数据是[DONE]，表示响应结束，关闭连接
        if (data === '[DONE]') {
          db.addMessage(currentSessionId, 'assistant', aiFUllContent).catch(console.error)
          // 自动生成会话标题（仅首次，内部会根据第一条用户消息生成）
          db.autoGenerateTitle(currentSessionId).catch(console.error)
          res.end()
          break
        }
        //把data数据序列化为JSON字符串
        try {
          const json = JSON.parse(data)
          const content = json.choices[0].delta.content || ''
          if (content) {
            aiFUllContent += content
            //如果内容不是空字符串，写入响应体
            res.write(`data:${content}\n\n`)
          }
        } catch (e) {
          console.error('解析JSON失败:', e)
        }
      }
    })
    // 监听response.data监听流上的触发事件，end事件表述数据抵达结束
    response.data.on('end', () => {
      res.end()
    })
    response.data.on('error', (err) => {
      console.log('豆包API错误:', err)
      res.write(`data:抱歉，AI服务暂时不可用，请稍后重试\n\n`)
      res.end()
    })
  } catch (error) {
    console.error('请求失败:', error)
    res.write(`data:抱歉，网络出错了\n\n`)
    res.end()
  }
  req.on('close', () => {
    console.log('客户端关闭连接')
  })
})

// 获取会话列表
app.get('/api/sessions', async (req, res) => {
  try {
    const sessions = await db.getSessionList()
    res.json({ success: true, data: sessions })
  } catch (error) {
    console.error('获取会话列表失败:', error)
    res.status(500).json({ success: false, message: '获取会话列表失败' })
  }
})

// 获取会话历史消息
app.get('/api/sessions/messages', async (req, res) => {
  try {
    const { sessionId } = req.query
    const messages = await db.getSessionMessages(sessionId)
    res.json({ success: true, data: messages })
  } catch (error) {
    console.error('获取历史消息失败:', error)
    res.status(500).json({ success: false, message: '获取历史消息失败' })
  }
})

// 删除会话
app.delete('/api/sessions', async (req, res) => {
  try {
    const { id } = req.query
    await db.deleteSession(id)
    res.json({ success: true })
  } catch (error) {
    console.error('删除会话失败:', error)
    res.status(500).json({ success: false, message: '删除会话失败' })
  }
})
app.listen(port, () => {
  console.log(`服务器运行在端口 ${port}`)
})
