//空气质量总体评价
export interface AirIndexesInterface {
  //空气质量（优、良、中、差）
  category: string,
  //空气质量颜色属性(rgba)
  color: {
    alpha: number,
    blue: number,
    green: number,
    red: number
  },
  //空气质量文字评价
  health: {
    //活动建议
    advice: {
      generalPopulation: string,
      [key: string]: any
    }
    effect: string
  }
  //其他属性
  [key: string]: any
}
//空气颗粒含量
interface AirPollutantsInterface {
  code: string,
  concentration: {
    unit: "μg/m³",
    value: number
  },
  fullName: string,
  name: string
}
//空气质量数据
export interface AirDataInterface {
  indexes: [AirIndexesInterface],
  pollutants: AirPollutantsInterface[],
  //监测站点
  stations: {
    id: string,
    name: string
  }[],
  //数据来源
  metadata: {
    tag: string
  }
}