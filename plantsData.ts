/** 植予 — 大西北（河套—宁夏—河西走廊—黄土高原等）侧重，可后续接 CMS */

export type PlantDetail = {
  id: string
  name: string
  whatIsIt: string
  suitablePlace: string
  toxicity: string
  howToPlant: string
  howToCare: string
  flowerToxic?: string
  flowerMeaning?: string
  suitableForWhom?: string
}

export type SubCategory = {
  id: string
  name: string
  plants: PlantDetail[]
}

export type MainCategory = {
  id: string
  name: string
  description: string
  backgroundImage: string
  subs: SubCategory[]
}

export const MAIN_CATEGORIES: MainCategory[] = [
  {
    id: 'crops',
    name: '农作物类',
    description: '西北灌区·旱塬·绿洲与设施主粮、经作与地理标志产品',
    backgroundImage:
      'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=1920&q=80',
    subs: [
      {
        id: 'grain-starch',
        name: '主粮与薯类',
        plants: [
          {
            id: 'rice-nx',
            name: '水稻（引黄灌区）',
            whatIsIt:
              '宁夏银川平原等引黄自流与扬水灌区重要口粮作物，与水旱轮作衔接油菜、蔬菜。',
            suitablePlace:
              '耕层深厚、灌排配套的稻田；盐碱地须先行改良与脱盐。',
            toxicity:
              '食用籽粒无毒；谷瘟用药须遵守安全间隔期。',
            howToPlant:
              '选用耐寒早熟衔接品种；旱育秧或保温秧田；机械直播注意封闭除草。',
            howToCare:
              '浅灌间歇晒田；稻瘟病、稻曲病与稻飞虱监测。',
          },
          {
            id: 'corn-nx',
            name: '玉米（饲粮兼用）',
            whatIsIt:
              '西北绿洲与旱塬当家作物之一，籽粒饲用青贮并重，机械化收割普及。',
            suitablePlace:
              '≥10℃积温适宜的中轻度盐碱改良地与旱塬梯田。',
            toxicity:
              '霉变籽粒禁用饲用；田间除草剂漂移防范邻近茄科。',
            howToPlant:
              '覆膜保温直播或育苗移栽；宽窄行利于通风透光。',
            howToCare:
              '大喇叭口期追肥灌溉；茎腐病、玉米螟综合防治。',
          },
          {
            id: 'spring-wheat-nw',
            name: '春小麦',
            whatIsIt:
              '河西走廊、宁夏南部山区春播一季小麦，面筋品质随降水与氮肥运筹变化。',
            suitablePlace:
              '冷凉旱塬与河谷川台地；风口地块慎用过高氮肥。',
            toxicity:
              '麸质过敏人群不宜主食制品。',
            howToPlant:
              '顶凌耙耱适墒播种；镇压保墒防蒸发。',
            howToCare:
              '白粉病、蚜虫发生前期药剂轮换。',
          },
          {
            id: 'potato-nx',
            name: '马铃薯（旱塬与灌溉区）',
            whatIsIt:
              '宁夏南部山区及毗邻黄土高原旱塬薯产业带优势作物，淀粉加工与鲜食并重。',
            suitablePlace:
              '通透砂壤至壤土；忌长期积水田。',
            toxicity:
              '发芽绿皮薯块含龙葵碱不可食用。',
            howToPlant:
              '脱毒种薯切块消毒；起垄栽培利于排水。',
            howToCare:
              '晚疫病预警防治；贮藏低温通风。',
          },
          {
            id: 'millet-nw',
            name: '谷子（粟）',
            whatIsIt:
              '杂粮文化与抗旱先锋作物，陕北陇东宁夏丘陵沟壑区仍有规模化种植。',
            suitablePlace:
              '向阳旱塬梯田；贫瘠坡地优于大块水田。',
            toxicity:
              '常规籽粒无毒。',
            howToPlant:
              '精量播种镇压保苗；谷子忌重茬。',
            howToCare:
              '黏虫、谷子白发瘟防治。',
          },
          {
            id: 'proso-nw',
            name: '糜子（黍）',
            whatIsIt:
              '抗旱早熟杂粮，可做糕点与传统酿造原料，黄土高原农牧交错带常见。',
            suitablePlace:
              '瘠薄旱地与休闲旱塬。',
            toxicity:
              '常规籽粒无毒。',
            howToPlant:
              '浅播镇压；群体密度适中防倒伏。',
            howToCare:
              '麻雀危害地块可考虑驱鸟网。',
          },
        ],
      },
      {
        id: 'oil-pulse',
        name: '油料与豆类',
        plants: [
          {
            id: 'sunflower-nx',
            name: '向日葵（油葵）',
            whatIsIt:
              '宁夏内蒙古毗邻黄河灌区主要油料作物，观光与经济兼用。',
            suitablePlace:
              '光照充足开阔条田；忌常年同一地块连作。',
            toxicity:
              '花粉过敏人群花期回避。',
            howToPlant:
              '宽窄行利于通风；花期辅助授粉。',
            howToCare:
              '菌核病、锈病重点年份药剂预案。',
          },
          {
            id: 'rape-spring-nw',
            name: '春油菜（河西·河套衔接区）',
            whatIsIt:
              '河西走廊与河套绿洲水旱轮作重要绿肥油用兼用作物，宁夏部分扬黄区可衔接种植。',
            suitablePlace:
              '灌溉有保障的中轻度盐碱地与绿洲壤土。',
            toxicity:
              '菜籽油常规精炼后可食用。',
            howToPlant:
              '适期播种防冻苗；硼肥运筹防花而不实。',
            howToCare:
              '菌核病、蚜虫媒介病毒病联防。',
          },
          {
            id: 'flax-nw',
            name: '胡麻（亚麻籽）',
            whatIsIt:
              '陇东陇南—河西走廊一带传统油料与食用油原料，宁夏部分地区亦有栽培。',
            suitablePlace:
              '旱塬川台地与绿洲边缘。',
            toxicity:
              '食用亚麻籽油适量；霉变籽粒禁用。',
            howToPlant:
              '窄行密植抑草；花期灌水量适中。',
            howToCare:
              '枯萎病地块实行轮作。',
          },
          {
            id: 'broadbean-nw',
            name: '蚕豆（粮食蔬菜兼用）',
            whatIsIt:
              '宁夏部分地区春季豆类作物，亦可菜用采摘。',
            suitablePlace:
              '排水良好壤土；忌涝渍。',
            toxicity:
              '蚕豆病患者禁食新鲜蚕豆。',
            howToPlant:
              '接种根瘤菌；播种不宜过深。',
            howToCare:
              '蚜虫媒介病毒早期防治。',
          },
        ],
      },
      {
        id: 'nx-special',
        name: '宁夏与西北地理标志作物',
        plants: [
          {
            id: 'goji-nx',
            name: '宁夏枸杞',
            whatIsIt:
              '中卫—中宁为核心带的药食同源果品，“宁夏枸杞”地理标志。',
            suitablePlace:
              '昼夜温差大、砾质灌淤土；花期避开毁灭性冰雹走廊。',
            toxicity:
              '干果常规食用安全；过敏体质慎用。',
            howToPlant:
              '种苗扦插定植；行间覆盖抑蒸发。',
            howToCare:
              '鲜果冷链衔接；干果分段烘干。',
          },
          {
            id: 'melon-nx',
            name: '中卫硒砂瓜',
            whatIsIt:
              '砾砂压砂旱塬西瓜栽培体系，中卫香山产区为代表。',
            suitablePlace:
              '砾砂旱塬配套节水灌溉试验示范区。',
            toxicity:
              '霉变瓜果丢弃。',
            howToPlant:
              '砾砂铺压厚度经验区间遵守农技规程。',
            howToCare:
              '枯萎病轮作预案。',
          },
          {
            id: 'daylily-nx',
            name: '黄花菜（栽培）',
            whatIsIt:
              '盐池—同心等地黄花菜栽培带，花蕾晒干食用。',
            suitablePlace:
              '黄土丘陵缓坡与灌溉配套条田。',
            toxicity:
              '鲜食花蕾需焯水去秋水仙碱类物质；干制后规范食用。',
            howToPlant:
              '宽行密植利于采摘；有机肥培土。',
            howToCare:
              '蚜虫、叶斑病雨季防治。',
          },
          {
            id: 'licorice-farm-nw',
            name: '甘草（仿野生与栽培）',
            whatIsIt:
              '鄂尔多斯南缘—宁夏东部沙地边缘有规范种植与抚育，药用根皮产业带环节之一。',
            suitablePlace:
              '沙壤至轻碱地；配套采挖更新制度。',
            toxicity:
              '药用须遵中医师指导；擅自大剂量不可取。',
            howToPlant:
              '种苗或根状茎繁殖；节水灌溉与轮作。',
            howToCare:
              '根腐病地块土壤消毒与轮作。',
          },
        ],
      },
      {
        id: 'facility-veg',
        name: '设施与绿洲特色瓜菜',
        plants: [
          {
            id: 'tomato-nw',
            name: '设施番茄（戈壁·沙地温室）',
            whatIsIt:
              '贺兰山东麓及河西部分区域利用光热与戈壁农业设施发展番茄基质或土培供应链。',
            suitablePlace:
              '配套水肥一体化与防风沙的温室集群。',
            toxicity:
              '青果与未成熟部分含番茄碱勿大量生食。',
            howToPlant:
              '无土或配方土；滴灌 EC 调控。',
            howToCare:
              '白粉病、灰霉病、粉虱联防。',
          },
          {
            id: 'melon-silver-nx',
            name: '甜瓜（绿洲与白牦牛走廊衔接）',
            whatIsIt:
              '河西走廊甜瓜历史悠久，宁夏黄河灌区亦有早熟甜瓜栽培。',
            suitablePlace:
              '昼夜温差大的灌溉绿洲壤土。',
            toxicity:
              '高糖人群适量。',
            howToPlant:
              '爬蔓栽培整枝留瓜。',
            howToCare:
              '蔓枯病、蚜虫媒介病毒防治。',
          },
          {
            id: 'pepper-nw',
            name: '辣椒（日光温室）',
            whatIsIt:
              '西北设施蔬菜主品种之一，冬春补光与保温管理关键。',
            suitablePlace:
              '沙性土滴灌温室；注意连作障碍。',
            toxicity:
              '儿童避免接触高辣度汁液入眼。',
            howToPlant:
              '嫁接或抗重茬基质；适时整枝。',
            howToCare:
              '疫病、灰霉病诊断后施药。',
          },
        ],
      },
      {
        id: 'dryland-mixed',
        name: '旱作杂粮与啤麦原料',
        plants: [
          {
            id: 'buckwheat-nw',
            name: '荞麦',
            whatIsIt:
              '黄土高原丘陵区短生育期杂粮，抗旱转作与特色食品原料。',
            suitablePlace:
              '冷凉旱塬与复种填闲地块。',
            toxicity:
              '常规籽粒无毒；光敏性皮炎患者避免大量接触花期粉尘。',
            howToPlant:
              '浅播镇压；适期防治霜冻。',
            howToCare:
              '钩刺蛾等食叶害虫监测。',
          },
          {
            id: 'oats-forage-nw',
            name: '燕麦（饲用·青贮）',
            whatIsIt:
              '河西宁夏农牧交错带春季播种燕麦用于饲草混播。',
            suitablePlace:
              '灌溉有保障的中轻度盐碱地与旱塬。',
            toxicity:
              '籽粒饲用常规无毒。',
            howToPlant:
              '混播紫花苜蓿第一年保护播种。',
            howToCare:
              '条纹花叶病毒蚜虫媒介防治。',
          },
          {
            id: 'barley-beer-nw',
            name: '啤酒大麦（河西—宁夏啤麦原料带）',
            whatIsIt:
              '酿造麦芽原料专业化生产基地集中于河西走廊—宁夏扬黄区间。',
            suitablePlace:
              '冷凉绿洲灌淤土；啤酒大麦纯净度要求高。',
            toxicity:
              '工业麦芽加工环节不属于家庭栽培。',
            howToPlant:
              '统一品种布局避免混杂。',
            howToCare:
              '赤霉病粒控制与收储降水。',
          },
        ],
      },
      {
        id: 'spice-hop',
        name: '香料·调料与啤酒花（河西—宁夏绿洲）',
        plants: [
          {
            id: 'cumin-hexi-nw',
            name: '孜然（河西走廊）',
            whatIsIt:
              '绿洲灌溉旱作孜然籽香料作物，孜然羊肉风味关联产区。',
            suitablePlace:
              '砂壤绿洲条田；忌涝渍。',
            toxicity:
              '常规调料用量无害。',
            howToPlant:
              '适期播种镇压。',
            howToCare:
              '蚜虫。',
          },
          {
            id: 'fennel-nw',
            name: '茴香（球茎·籽实兼用）',
            whatIsIt:
              '宁夏川区设施与大田衔接芳香蔬菜调料作物。',
            suitablePlace:
              '肥沃保湿灌溉地。',
            toxicity:
              '常规食用。',
            howToPlant:
              '育苗定植。',
            howToCare:
              '白粉病。',
          },
          {
            id: 'hop-hexi-nw',
            name: '啤酒花（河西啤酒工业原料）',
            whatIsIt:
              '河西走廊啤酒花苦味酸芳香树脂啤酒酿造专用攀援草本。',
            suitablePlace:
              '灌溉有保障支架篱架园区。',
            toxicity:
              '工业原料非家庭食用。',
            howToPlant:
              '无性繁殖篱架。',
            howToCare:
              '霜霉病。',
          },
        ],
      },
    ],
  },
  {
    id: 'trees',
    name: '树类',
    description: '农田林网·荒漠绿洲边缘防护与经济林果常用乔木灌木',
    backgroundImage:
      'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1920&q=80',
    subs: [
      {
        id: 'shelterbelt',
        name: '农田防护与速生行道',
        plants: [
          {
            id: 'poplar-nx',
            name: '新疆杨 / 河北杨',
            whatIsIt:
              '宁夏平原农田林网骨干树种之一，防风固沙兼用。',
            suitablePlace:
              '渠旁路旁宽幅林带；留出架空线与建筑物距离。',
            toxicity:
              '飞絮过敏人群花期回避。',
            howToPlant:
              '大穴客土；前两年灌溉。',
            howToCare:
              '天牛、溃疡病兼治。',
          },
          {
            id: 'elm-russian-nw',
            name: '沙枣（胡颓子科）',
            whatIsIt:
              '西北荒漠绿洲边缘常见乡土乔木，花期芳香耐盐碱。',
            suitablePlace:
              '绿洲外围轻度盐碱地与戈壁农田交接带。',
            toxicity:
              '果实少量食用地域习俗不一；婴幼儿勿喂未知野生果实。',
            howToPlant:
              '植苗造林浇水抚育。',
            howToCare:
              '沙枣木虱监测。',
          },
          {
            id: 'pine-nw',
            name: '樟子松（川区绿化）',
            whatIsIt:
              '贺兰山东麓沙地与川区行道绿化候选针叶树种之一。',
            suitablePlace:
              '通透性土壤；避开积水洼地。',
            toxicity:
              '松花粉不致日常有毒。',
            howToPlant:
              '容器苗雨季栽植。',
            howToCare:
              '松苗猝倒病检疫。',
          },
        ],
      },
      {
        id: 'eco-shrub',
        name: '荒漠·黄土丘陵生态修复灌木',
        plants: [
          {
            id: 'caragana-nw',
            name: '柠条（锦鸡儿）',
            whatIsIt:
              '防风固沙先锋灌木，鄂尔多斯高原—宁夏东部沙地梯田埂常用。',
            suitablePlace:
              '瘠薄沙地与撂荒坡耕地埂。',
            toxicity:
              '饲用须经青贮氨化等专业处理。',
            howToPlant:
              '雨季鱼鳞坑栽植。',
            howToCare:
              '平茬更新周期遵循水土保持规程。',
          },
          {
            id: 'seabuckthorn-nw',
            name: '沙棘',
            whatIsIt:
              '黄土丘陵沟壑区丘陵灌木经济生态兼用树种，果汁黄酮含量高。',
            suitablePlace:
              '向阳坡地与河岸缓冲带。',
            toxicity:
              '果实酸性较强胃酸过多适量。',
            howToPlant:
              '雌雄株配置采收果园。',
            howToCare:
              '锈病与蛀干害虫联防。',
          },
          {
            id: 'haloxylon-nw',
            name: '梭梭（荒漠造林）',
            whatIsIt:
              '阿拉善—河西荒漠绿洲外围典型旱生树种，承载肉苁蓉寄生栽培。',
            suitablePlace:
              '砾漠固定沙丘区域工程造林。',
            toxicity:
              '非专业人士勿随意采挖荒漠植被。',
            howToPlant:
              '雨季播种造林配合围栏禁牧。',
            howToCare:
              '鼠害与风沙掩埋扶正。',
          },
        ],
      },
      {
        id: 'fruit-wood',
        name: '经济林果乔木',
        plants: [
          {
            id: 'apple-nx',
            name: '苹果（六盘山冷凉走廊）',
            whatIsIt:
              '宁夏南部山区—毗邻陇东黄土高原优质苹果产区。',
            suitablePlace:
              '海拔与降水匹配的冷凉湿润坡台。',
            toxicity:
              '果核误食有风险。',
            howToPlant:
              '矮砧密植或乔砧疏散。',
            howToCare:
              '腐烂病、蚜虫媒介病毒联防。',
          },
          {
            id: 'jujube-tree-nw',
            name: '枣树（中卫同心产区）',
            whatIsIt:
              '灌溉绿洲旱塬红枣浓缩产区骨干树种。',
            suitablePlace:
              '深厚土层灌溉有保障园地。',
            toxicity:
              '结果期农药遵守间隔期。',
            howToPlant:
              '宽行密株整形修剪。',
            howToCare:
              '裂果雨季排水；枣疯病剔除病株。',
          },
          {
            id: 'walnut-nw',
            name: '核桃（六盘山外围）',
            whatIsIt:
              '黄土高原沟壑区庭院与条田四周常见木本粮油树种。',
            suitablePlace:
              '背风向阳台地；忌长期滞水。',
            toxicity:
              '青皮汁液易致皮肤过敏操作戴手套。',
            howToPlant:
              '嫁接苗建园。',
            howToCare:
              '举肢蛾、细菌性黑斑病联防。',
          },
        ],
      },
      {
        id: 'garden-amenity',
        name: '庭院与廊道观花观形',
        plants: [
          {
            id: 'lilac-nw',
            name: '紫丁香',
            whatIsIt:
              '华北—西北城镇绿化与庭院常见乡土香花树种。',
            suitablePlace:
              '庭院半阴至全日照；忌低洼积水。',
            toxicity:
              '少量观赏无毒。',
            howToPlant:
              '早春或秋季带土球。',
            howToCare:
              '花后整形与病枝清理。',
          },
          {
            id: 'forsythia-nw',
            name: '连翘（早春灌木）',
            whatIsIt:
              '黄土高原城镇春季重要黄色观花灌木。',
            suitablePlace:
              '向阳排水良好绿地。',
            toxicity:
              '药用连翘药材须炮制处方。',
            howToPlant:
              '丛栽整形。',
            howToCare:
              '蚜虫早期防治。',
          },
        ],
      },
    ],
  },
  {
    id: 'fruits',
    name: '水果类',
    description:
      '对照果树栽培学分类与西北产区：藤本·仁果·核果·枣类·浆果·瓜果·坚果等优势带（鲜食果品视角）',
    backgroundImage: 'bg-fruits-orchard.png',
    subs: [
      {
        id: 'vine-grape',
        name: '藤本栽培（葡萄·猕猴桃试验）',
        plants: [
          {
            id: 'grape-nx',
            name: '酿酒葡萄（贺兰山东麓地理标志）',
            whatIsIt:
              '砾砂钙质土壤与昼夜温差造就多酚风味，葡萄酒产业集群核心原料。',
            suitablePlace:
              '砾砂排水良好坡地与灌淤扇。',
            toxicity:
              '发酵饮品未成年人禁用。',
            howToPlant:
              '厂字形篱架叶幕管理。',
            howToCare:
              '霜霉病、白腐病关键期联防。',
          },
          {
            id: 'table-grape-nx',
            name: '鲜食葡萄（设施或露地）',
            whatIsIt:
              '灌溉绿洲早熟葡萄衔接消费市场。',
            suitablePlace:
              '配套灌溉果园；越冬防寒配合防风障。',
            toxicity:
              '宠物禁食葡萄干。',
            howToPlant:
              '大棚保温催芽。',
            howToCare:
              '穗轴褐枯病监测。',
          },
          {
            id: 'kiwi-trial-nw',
            name: '猕猴桃（川区试验栽培）',
            whatIsIt:
              '六盘山外围冷凉川区少量引进雌雄株配套栽培试验。',
            suitablePlace:
              '排水良好棕壤沙壤；忌积水。',
            toxicity:
              '鲜果常规食用；过敏体质初次少量。',
            howToPlant:
              '支架篱壁整形。',
            howToCare:
              '溃疡病预防苗木检疫。',
          },
        ],
      },
      {
        id: 'pome',
        name: '仁果类（苹果·梨）',
        plants: [
          {
            id: 'apple-fresh-nx',
            name: '鲜食苹果（富士·元帅系）',
            whatIsIt:
              '中卫南山台子—黄土高原西北部衔接地带优质苹果商品基地组成部分。',
            suitablePlace:
              '冷凉昼夜温差大区园地。',
            toxicity:
              '果核误食有风险。',
            howToPlant:
              '矮砧密植自由纺锤形。',
            howToCare:
              '腐烂病、蚜虫联防。',
          },
          {
            id: 'pear-crisp-nw',
            name: '早酥梨（沙地梨园）',
            whatIsIt:
              '河西走廊与河套绿洲梨主栽类型之一，西北冷凉区早熟梨代表。',
            suitablePlace:
              '黄河灌淤土与绿洲壤土梨园。',
            toxicity:
              '常规鲜食。',
            howToPlant:
              '疏散分层形打开光路。',
            howToCare:
              '梨黑星病联防。',
          },
          {
            id: 'pear-hexi-nw',
            name: '香水梨（河西地方类型）',
            whatIsIt:
              '河西走廊传统地方梨资源，贮藏后食用品质转化明显。',
            suitablePlace:
              '海拔与冷量匹配川地果园。',
            toxicity:
              '常规鲜食。',
            howToPlant:
              '嫁接建园。',
            howToCare:
              '果实轮纹病。',
          },
        ],
      },
      {
        id: 'stone-drupes',
        name: '核果类（桃·杏·李·樱桃）',
        plants: [
          {
            id: 'apricot-py',
            name: '彭阳红梅杏',
            whatIsIt:
              '六盘山东麓黄土丘陵沟壑特色杏产区代表。',
            suitablePlace:
              '向阳梯田果园防冻烟熏。',
            toxicity:
              '苦杏仁苷果仁勿生食。',
            howToPlant:
              '整形修剪采光。',
            howToCare:
              '穿孔病与蚜虫联防。',
          },
          {
            id: 'apricot-li-guang-nw',
            name: '李广杏（河西走廊）',
            whatIsIt:
              '敦煌—河西走廊绿洲传统核果类名产，早熟鲜食。',
            suitablePlace:
              '灌溉有保障、春季防晚霜园地。',
            toxicity:
              '苦味仁勿生食。',
            howToPlant:
              '开心形整枝。',
            howToCare:
              '杏仁蜂监测。',
          },
          {
            id: 'nectarine-nw',
            name: '油桃（日光温室促早）',
            whatIsIt:
              '贺兰山东麓外围川区温室桃促成栽培。',
            suitablePlace:
              '温室蜜蜂授粉。',
            toxicity:
              '桃毛过敏人群谨慎。',
            howToPlant:
              '合理负载摘果。',
            howToCare:
              '穿孔病防治。',
          },
          {
            id: 'plum-nw',
            name: '李子（宁夏川区果园）',
            whatIsIt:
              '灌溉绿洲李子中小面积果园鲜食采收。',
            suitablePlace:
              '肥沃排水良好园地。',
            toxicity:
              '果核忌食。',
            howToPlant:
              '篱壁整形。',
            howToCare:
              '李小食心虫联防。',
          },
          {
            id: 'cherry-hoop-nw',
            name: '甜樱桃（设施试验）',
            whatIsIt:
              '冷凉川区日光温室甜樱桃促成栽培试验拓展冬春鲜果。',
            suitablePlace:
              '防风保温性能良好温室。',
            toxicity:
              '果核对宠物有误吞风险。',
            howToPlant:
              '矮砧密植。',
            howToCare:
              '褐斑病。',
          },
        ],
      },
      {
        id: 'jujube-class',
        name: '枣类（黄河灌溉绿洲特色）',
        plants: [
          {
            id: 'jujube-nx',
            name: '灵武长枣（鲜食）',
            whatIsIt:
              '皮薄核小果肉致密的地方良种。',
            suitablePlace:
              '黄河灌溉绿洲园地。',
            toxicity:
              '空腹过量高糖肠胃不适。',
            howToPlant:
              '花期遇雨排水。',
            howToCare:
              '缩果病联防。',
          },
          {
            id: 'jujube-round-nx',
            name: '同心圆枣（鲜食·制干衔接）',
            whatIsIt:
              '中卫—同心灌溉绿洲旱塬过渡带红枣产区品类之一。',
            suitablePlace:
              '深厚土层园地。',
            toxicity:
              '血糖人群适量。',
            howToPlant:
              '纺锤形矮冠。',
            howToCare:
              '裂果雨季排水。',
          },
        ],
      },
      {
        id: 'berry-soft',
        name: '浆果与小浆果（设施·采摘园试验）',
        plants: [
          {
            id: 'strawberry-nw',
            name: '草莓（基质栽培）',
            whatIsIt:
              '戈壁日光温室基质草莓冬春鲜果。',
            suitablePlace:
              '高效节水温室。',
            toxicity:
              '残留农药遵守采收间隔。',
            howToPlant:
              '高架基质滴灌。',
            howToCare:
              '白粉病、红蜘蛛联防。',
          },
          {
            id: 'berry-trial-nw',
            name: '树莓（试验示范）',
            whatIsIt:
              '观光采摘园引进浆果试验。',
            suitablePlace:
              '灌溉园地。',
            toxicity:
              '茎刺刺伤防护。',
            howToPlant:
              '篱架栽培。',
            howToCare:
              '蚜虫媒介病毒。',
          },
          {
            id: 'blueberry-trial-nw',
            name: '蓝莓（酸性基质试验）',
            whatIsIt:
              '六盘山外围冷凉区基质酸碱调理试验栽培。',
            suitablePlace:
              '灌溉有保障酸性基质或无土。',
            toxicity:
              '常规鲜食。',
            howToPlant:
              '盆栽或大垄。',
            howToCare:
              '鸟害防护。',
          },
          {
            id: 'blackcurrant-nw',
            name: '黑加仑（小浆果试验）',
            whatIsIt:
              '河西宁夏少量引进加工兼鲜食浆果试验。',
            suitablePlace:
              '冷凉灌溉园地。',
            toxicity:
              '常规果实食用。',
            howToPlant:
              '带状定植。',
            howToCare:
              '白粉病。',
          },
        ],
      },
      {
        id: 'melon-oasis',
        name: '绿洲瓜果类（西瓜·甜瓜·籽瓜）',
        plants: [
          {
            id: 'watermelon-oasis-nw',
            name: '绿洲西瓜（大田·戈壁衔接）',
            whatIsIt:
              '河西—宁夏绿洲籽瓜籽仁加工与西瓜栽培茬口衔接。',
            suitablePlace:
              '昼夜温差大的绿洲壤土。',
            toxicity:
              '霉变瓜果丢弃。',
            howToPlant:
              '覆膜保温。',
            howToCare:
              '疫病雨水年份联防。',
          },
          {
            id: 'melon-white-nw',
            name: '白兰瓜·薄皮甜瓜（绿洲商品瓜）',
            whatIsIt:
              '河西走廊传统甜瓜栽培类型与宁夏早熟甜瓜。',
            suitablePlace:
              '灌溉绿洲壤土。',
            toxicity:
              '高糖人群适量。',
            howToPlant:
              '爬蔓整枝。',
            howToCare:
              '蔓枯病。',
          },
          {
            id: 'melon-seed-nw',
            name: '籽瓜（籽仁加工专用）',
            whatIsIt:
              '河西走廊籽仁炒制休闲食品加工原料籽瓜籽。',
            suitablePlace:
              '绿洲大田覆膜。',
            toxicity:
              '霉变丢弃。',
            howToPlant:
              '宽幅覆膜。',
            howToCare:
              '蚜虫媒介病毒。',
          },
        ],
      },
      {
        id: 'nuts-arid',
        name: '坚果类（黄土丘陵·南疆衔接消费）',
        plants: [
          {
            id: 'walnut-fresh-nw',
            name: '鲜食核桃（六盘山外围产区）',
            whatIsIt:
              '黄土高原沟壑区核桃鲜食青皮采收与干果加工并重。',
            suitablePlace:
              '背风向阳台坡园地。',
            toxicity:
              '青皮汁液皮肤过敏防护。',
            howToPlant:
              '嫁接良种。',
            howToCare:
              '举肢蛾联防。',
          },
          {
            id: 'almond-xj-nw',
            name: '巴旦木（南疆产区衔接西北消费）',
            whatIsIt:
              '新疆南疆干旱绿洲巴旦木仁干果流通衔接西北消费市场。',
            suitablePlace:
              '原产地专业性绿洲产区认知。',
            toxicity:
              '坚果过敏人群禁食。',
            howToPlant:
              '原产地规模化果园。',
            howToCare:
              '贮藏防霉变。',
          },
        ],
      },
    ],
  },
  {
    id: 'flowers',
    name: '花类',
    description: '西北耐寒宿根·乡土野花园林应用与节水花坛植物',
    backgroundImage:
      'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1920&q=82',
    subs: [
      {
        id: 'perennial-north',
        name: '耐寒多年生花卉',
        plants: [
          {
            id: 'peony-nx',
            name: '牡丹（栽培种）',
            whatIsIt:
              '黄土庭院春季重磅观花灌木亚灌木。',
            suitablePlace:
              '排水极佳南向庭院。',
            toxicity:
              '误食茎叶有风险。',
            howToPlant:
              '秋季分株覆土勿深。',
            howToCare:
              '雨后灰霉。',
            flowerToxic:
              '观赏为主。',
            flowerMeaning: '富贵吉祥。',
            suitableForWhom:
              '有庭院空间的爱好者。',
          },
          {
            id: 'herbaceous-peony-nw',
            name: '芍药（草本）',
            whatIsIt:
              '牡丹姊妹春花宿根草本。',
            suitablePlace:
              '阳光充足花坛。',
            toxicity:
              '根茎芍药苷误食胃肠不适。',
            howToPlant:
              '秋季分株。',
            howToCare:
              '白粉病。',
            flowerMeaning: '惜别与情有独钟。',
            flowerToxic: '观赏无毒。',
            suitableForWhom:
              '北方花坛爱好者。',
          },
          {
            id: 'rose-north-nw',
            name: '月季（耐寒杂交品种）',
            whatIsIt:
              '园林隔离带与庭院芳香观花灌木。',
            suitablePlace:
              '全日照通风。',
            toxicity:
              '刺刺伤。',
            howToPlant:
              '休眠季修剪。',
            howToCare:
              '黑斑病、蚜虫联防。',
            flowerMeaning: '爱与敬意。',
            flowerToxic: '观赏无毒。',
            suitableForWhom:
              '庭院与露台。',
          },
        ],
      },
      {
        id: 'native-steppe',
        name: '乡土与高山草甸花卉引用',
        plants: [
          {
            id: 'iris-lactea-nw',
            name: '马蔺（马兰花）',
            whatIsIt:
              '盐碱草甸乡土鸢尾耐旱耐寒常用于路边绿地。',
            suitablePlace:
              '贫瘠砾石地与河岸缓冲带。',
            toxicity:
              '常规观赏无毒。',
            howToPlant:
              '分株。',
            howToCare:
              '雨季排水。',
            flowerMeaning: '坚韧。',
            flowerToxic: '无毒。',
            suitableForWhom:
              '节水园林。',
          },
          {
            id: 'hollyhock-nw',
            name: '蜀葵（庭院屏障）',
            whatIsIt:
              '黄土庭院高大直立春花序列。',
            suitablePlace:
              '靠山墙屏障。',
            toxicity:
              '种子极少误食。',
            howToPlant:
              '直播或育苗。',
            howToCare:
              '锈病。',
            flowerMeaning: '步步高升。',
            flowerToxic: '观赏无毒。',
            suitableForWhom:
              '乡村庭院。',
          },
          {
            id: 'sedum-showy-nw',
            name: '八宝景天（抗旱地被）',
            whatIsIt:
              '景天科耐寒多肉花卉常用于岩石园。',
            suitablePlace:
              '全日照贫瘠砾石花坛。',
            toxicity:
              '常规无毒。',
            howToPlant:
              '扦插。',
            howToCare:
              '忌涝。',
            flowerMeaning: '坚毅。',
            flowerToxic: '无毒。',
            suitableForWhom:
              '节水园艺。',
          },
        ],
      },
      {
        id: 'annual-bedding',
        name: '一年生花坛植物',
        plants: [
          {
            id: 'marigold',
            name: '万寿菊',
            whatIsIt:
              '夏秋旱塬城镇花坛骨干。',
            suitablePlace:
              '全日照。',
            toxicity:
              '极少数花粉过敏。',
            howToPlant:
              '育苗移栽。',
            howToCare:
              '蚜虫。',
            flowerMeaning: '健康长寿。',
            flowerToxic: '观赏无毒。',
            suitableForWhom:
              '市政园林与亲子。',
          },
          {
            id: 'petunia-nw',
            name: '矮牵牛（基质花坛）',
            whatIsIt:
              '绿洲城镇节水花坛悬挂品种。',
            suitablePlace:
              '日光温室育苗移栽。',
            toxicity:
              '观赏无毒。',
            howToPlant:
              '穴盘苗。',
            howToCare:
              '白粉虱联防。',
            flowerMeaning: '安心。',
            flowerToxic: '无毒。',
            suitableForWhom:
              '阳台与铺装花坛。',
          },
          {
            id: 'salvia-nw',
            name: '一串红（夏秋花坛）',
            whatIsIt:
              '节水时令花卉。',
            suitablePlace:
              '日照充足。',
            toxicity:
              '观赏无毒。',
            howToPlant:
              '育苗移栽。',
            howToCare:
              '蚜虫。',
            flowerMeaning: '热烈。',
            flowerToxic: '无毒。',
            suitableForWhom:
              '节庆花坛。',
          },
        ],
      },
      {
        id: 'dry-garden',
        name: '节水岩石园与芳香草本',
        plants: [
          {
            id: 'dianthus-nw',
            name: '石竹（耐寒草本）',
            whatIsIt:
              '抗旱耐寒草本花坛。',
            suitablePlace:
              '砾石花坛。',
            toxicity:
              '无毒。',
            howToPlant:
              '扦插育苗。',
            howToCare:
              '排水。',
            flowerMeaning: '母爱。',
            flowerToxic: '无毒。',
            suitableForWhom:
              '岩石园。',
          },
          {
            id: 'mongolian-violet-nw',
            name: '蒙古莸（芳香灌木）',
            whatIsIt:
              '干旱草原过渡带乡土芳香灌木少量园林引用。',
            suitablePlace:
              '砾漠庭院。',
            toxicity:
              '常规观赏。',
            howToPlant:
              '扦插。',
            howToCare:
              '修剪。',
            flowerMeaning: '旷野之息。',
            flowerToxic: '资料少，勿误食。',
            suitableForWhom:
              '乡土植物园。',
          },
        ],
      },
    ],
  },
  {
    id: 'grass',
    name: '草类',
    description: '冷季草坪·苜蓿燕麦饲草·荒漠沙生植被与观赏草',
    backgroundImage:
      'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?auto=format&fit=crop&w=1920&q=82',
    subs: [
      {
        id: 'lawn-turf',
        name: '草坪与运动场',
        plants: [
          {
            id: 'kentucky-bluegrass',
            name: '早熟禾混播草坪',
            whatIsIt:
              '银川吴忠等城镇园林冷季混播草坪（早熟禾黑麦草等）。',
            suitablePlace:
              '灌溉有保障公园；旱区不宜强推高耗水草坪。',
            toxicity:
              '除草剂残留遵守入场间隔。',
            howToPlant:
              '坪床改良。',
            howToCare:
              '打孔通气。',
          },
          {
            id: 'fine-fescue-nw',
            name: '细羊茅混播（节水草坪试验）',
            whatIsIt:
              '干旱草原过渡带节水草坪试验品种。',
            suitablePlace:
              '补水受限游园。',
            toxicity:
              '无毒。',
            howToPlant:
              '混播。',
            howToCare:
              '适度修剪。',
          },
        ],
      },
      {
        id: 'forage-legume',
        name: '豆科禾本科饲草',
        plants: [
          {
            id: 'alfalfa',
            name: '紫花苜蓿',
            whatIsIt:
              '宁夏扬黄灌区稳产多年生牧草。',
            suitablePlace:
              '盐碱改良地与绿洲草场。',
            toxicity:
              '盛花期胀气风险牲畜饲喂规程。',
            howToPlant:
              '接种根瘤菌。',
            howToCare:
              '锈病联防。',
          },
          {
            id: 'oat-silage-nw',
            name: '燕麦（青贮兼籽粒）',
            whatIsIt:
              '农牧交错带春季燕麦青贮奶牛饲料。',
            suitablePlace:
              '灌溉农牧配套。',
            toxicity:
              '饲草质量安全。',
            howToPlant:
              '混播时间衔接。',
            howToCare:
              '蚜虫。',
          },
          {
            id: 'sandwort-nw',
            name: '沙打旺（改良牧草）',
            whatIsIt:
              '鄂尔多斯沙地改良栽培高产牧草根瘤菌发达。',
            suitablePlace:
              '风沙固定后半固定沙地。',
            toxicity:
              '发霉饲草禁用。',
            howToPlant:
              '雨季播种。',
            howToCare:
              '鼠害。',
          },
        ],
      },
      {
        id: 'ornamental-grass',
        name: '观赏草',
        plants: [
          {
            id: 'pennisetum-nw',
            name: '狼尾草（观赏栽培）',
            whatIsIt:
              '砾石花坛观赏花序抗旱。',
            suitablePlace:
              '全日照贫瘠花坛。',
            toxicity:
              '无毒。',
            howToPlant:
              '分株。',
            howToCare:
              '越冬覆盖。',
          },
          {
            id: 'needlegrass-nw',
            name: '细叶针茅（乡土观赏引用）',
            whatIsIt:
              '高山草甸乡土禾草少量岩石园引用。',
            suitablePlace:
              '砾石全日照。',
            toxicity:
              '无毒。',
            howToPlant:
              '育苗移栽。',
            howToCare:
              '忌涝。',
          },
        ],
      },
      {
        id: 'desert-sandy',
        name: '荒漠沙生与庇护植被认知',
        plants: [
          {
            id: 'camelthorn-nw',
            name: '骆驼刺（荒漠灌木）',
            whatIsIt:
              '砾漠灌木固定流沙根系极深。',
            suitablePlace:
              '荒漠自然保护区植被认知。',
            toxicity:
              '非专业人员勿采摘荒漠植被。',
            howToPlant:
              '仅限生态修复工程。',
            howToCare:
              '封禁抚育。',
          },
          {
            id: 'acha-grass-nw',
            name: '芨芨草（湿地盐碱草甸）',
            whatIsIt:
              '黄土高原盐碱湿地草甸标志禾草群落。',
            suitablePlace:
              '河岸盐碱沼泽草甸原生植被保护区。',
            toxicity:
              '饲用须经农牧指导。',
            howToPlant:
              '自然保护区原生植被。',
            howToCare:
              '禁止私自采挖。',
          },
        ],
      },
      {
        id: 'salt-meadow',
        name: '盐碱草甸与猪毛菜类（盐生／耐盐植被）',
        plants: [
          {
            id: 'suaeda-nw',
            name: '碱蓬（盐地碱蓬）',
            whatIsIt:
              '河套—宁夏黄河滩涂盐碱湿地盐生植被演替先锋肉质盐生植物。',
            suitablePlace:
              '滨岸盐渍潮间带原生植被保护区。',
            toxicity:
              '非专业勿采食野生盐生植物。',
            howToPlant:
              '自然植被保护。',
            howToCare:
              '湿地封育。',
          },
          {
            id: 'kalidium-nw',
            name: '盐爪爪（荒漠盐生灌木）',
            whatIsIt:
              '荒漠—盐化低地耐盐小半灌木群落组成种。',
            suitablePlace:
              '盐漠过渡带生态修复认知。',
            toxicity:
              '饲用须经畜牧草原科学指导。',
            howToPlant:
              '仅限工程与自然恢复。',
            howToCare:
              '围栏禁牧。',
          },
          {
            id: 'salsola-nw',
            name: '猪毛菜（盐生／旱生苋科草本）',
            whatIsIt:
              '黄土丘陵砾漠路边常见乡土草本群落成员。',
            suitablePlace:
              '撂荒旱塬砾石地与路旁。',
            toxicity:
              '不明野生植株勿随意食用。',
            howToPlant:
              '乡土植被认知。',
            howToCare:
              '水土保持。',
          },
        ],
      },
    ],
  },
]

export function findPlant(
  categoryId: string,
  subId: string,
  plantId: string,
): PlantDetail | undefined {
  const cat = MAIN_CATEGORIES.find((c) => c.id === categoryId)
  const sub = cat?.subs.find((s) => s.id === subId)
  return sub?.plants.find((p) => p.id === plantId)
}

export function findCategory(categoryId: string) {
  return MAIN_CATEGORIES.find((c) => c.id === categoryId)
}
