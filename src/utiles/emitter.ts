import mitt from 'mitt'
import type { weatherInterface } from '../components/types/Weather'
type Event = {
  sendWeatherInfo: weatherInterface
  sendCityList: string[]
  toggleAiChatPanel: boolean
}
const emitter = mitt<Event>()
export default emitter


