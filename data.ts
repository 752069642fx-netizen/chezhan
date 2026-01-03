import { Hall, PresetRoute, AutoTerm, VRCar, ChatMode } from './types';

// Data derived from the user's provided images of the layout
export const HALL_DATA: Hall[] = [
  {
    id: 'W1',
    name: 'W1 Hall',
    description: 'New Energy & Smart Tech',
    color: 'bg-emerald-500',
    image: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&q=80&w=800',
    brands: [
      'BYD', 'Tesla', 'Nio (蔚来)', 'Xpeng (小鹏)', 'Li Auto (理想)', 
      'Avatr (阿维塔)', 'Zeekr (极氪)', 'Deepal (深蓝)', 'Fang Cheng Bao (方程豹)',
      'Yangwang (仰望)', 'Denza (腾势)', 'Arcfox (极狐)', 'Onvo (乐道)', 
      'Link & Co (领克)', 'Changan Qiyuan (长安启源)'
    ]
  },
  {
    id: 'E1',
    name: 'E1 Hall',
    description: 'Luxury & High-End',
    color: 'bg-indigo-500',
    image: 'https://images.unsplash.com/photo-1503376763036-066120622c74?auto=format&fit=crop&q=80&w=800',
    brands: [
      'Mercedes-Benz', 'BMW', 'Audi', 'Volvo', 'Cadillac', 'Lincoln', 
      'IM Motors (智己)', 'Smart', 'Voyah (岚图)', 'AITO (问界/鸿蒙智行)',
      'Jeep', 'Jaguar Land Rover', 'Hongqi (High-end)', 'Hyptec (昊铂)'
    ]
  },
  {
    id: 'W2',
    name: 'W2 Hall',
    description: 'Joint Ventures & Global Brands',
    color: 'bg-blue-500',
    image: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&q=80&w=800',
    brands: [
      'SAIC Volkswagen', 'FAW Volkswagen', 'GAC Toyota', 'GAC Honda',
      'Dongfeng Honda', 'Beijing Hyundai', 'Changan Ford', 'Buick',
      'Dongfeng Nissan', 'Mazda', 'Jetta', 'Hongqi (Mainstream)'
    ]
  },
  {
    id: 'E2',
    name: 'E2 Hall',
    description: 'Leading Domestic Brands',
    color: 'bg-orange-500',
    image: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&q=80&w=800',
    brands: [
      'Geely', 'Chery', 'Changan Auto', 'GWM (Great Wall)', 'Haval',
      'Wuling', 'MG', 'Roewe', 'GAC Aion', 'Leapmotor (零跑)',
      'Jetour (捷途)', 'Exeed (星途)', 'Dongfeng Aeolus', 'Baojun'
    ]
  },
  {
    id: 'W3',
    name: 'W3 Hall',
    description: 'Commercial & Components',
    color: 'bg-slate-400',
    image: 'https://images.unsplash.com/photo-1519003722824-194d4455a60c?auto=format&fit=crop&q=80&w=800',
    brands: ['Commercial Vehicles', 'Auto Parts', 'Services']
  },
  {
    id: 'E3',
    name: 'E3 Hall',
    description: 'Events & Media',
    color: 'bg-slate-400',
    image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=800',
    brands: ['Opening Ceremony', 'Media Center', 'Test Drive Registration']
  }
];

export const MAP_LAYOUT = {
  // Simple grid representation for the visualizer
  leftSide: ['W1', 'W2', 'W3'],
  rightSide: ['E1', 'E2', 'E3'],
  center: 'Central Plaza'
};

export const CHAT_MODES: ChatMode[] = [
  {
    id: 'pro',
    name: '🔧 专业模式',
    description: '硬核参数解析，竞品深度对比',
    prompt: '请切换到【专业模式】。接下来的回答请侧重于车辆技术参数（如扭矩、热效率、智驾芯片算力）、价格配置分析以及与竞品的深度对比。',
    icon: '🔧',
    color: 'bg-slate-800 text-white',
    sampleText: '专业模式已就绪。为您提供扭矩、热效率等硬核参数解析，以及同级竞品的深度对比分析。'
  },
  {
    id: 'family',
    name: '👨‍👩‍👧 家庭模式',
    description: '通俗易懂，适合带孩子观展',
    prompt: '请切换到【家庭模式】。请用通俗易懂、生动有趣的语言讲解，多打比方，关注安全性、舒适度和空间，适合讲给孩子和家人听。',
    icon: '🧸',
    color: 'bg-orange-100 text-orange-800',
    sampleText: '家庭模式开启啦！我会用最简单有趣的话给小朋友介绍汽车，就像讲故事一样哦！'
  },
  {
    id: 'xiang',
    name: '🌶️ 湘味模式',
    description: '弗兰口味，融入长沙方言',
    prompt: '请切换到【湘味模式】。请在回答中融入长沙方言（如“韵味”、“霸蛮”、“满哥”），语气热情泼辣，结合长沙本地文化元素，增强地域认同感。',
    icon: '🌶️',
    color: 'bg-red-600 text-white',
    sampleText: '要得！湘味模式来哒。满哥妹陀，我们一起恰杯茶颜，看车展，霸蛮韵味！'
  }
];

export const AUTO_TERMS: AutoTerm[] = [
  { term: 'NEDC / CLTC / WLTC', category: '续航标准', description: '衡量电动车续航里程的三大主要测试标准。' },
  { term: 'L2 / L3 自动驾驶', category: '智能驾驶', description: '车辆自动驾驶辅助系统的不同等级划分。' },
  { term: 'OTA (空中升级)', category: '智能互联', description: '像手机更新系统一样远程升级车辆软件。' },
  { term: '800V 高压快充', category: '补能技术', description: '大幅缩短充电时间的新一代充电平台技术。' },
  { term: '激光雷达 (LiDAR)', category: '感知硬件', description: '高阶智驾车辆的"眼睛"，用于精准探测周边环境。' },
  { term: '三电系统', category: '核心技术', description: '电动车的核心：电池、电机、电控系统。' },
  { term: 'HUD (抬头显示)', category: '智能座舱', description: '将行车信息投影在挡风玻璃上的技术。' },
  { term: 'MPV / SUV / 轿跑', category: '车型分类', description: '常见的不同汽车车身形态分类。' }
];

export const PRESET_ROUTES: PresetRoute[] = [
  {
    id: 'ev-tech',
    name: '⚡ 新能源科技之旅',
    description: '一站式打卡最新造车新势力与黑科技',
    halls: ['W1', 'E1', 'E2'],
    type: 'indoor'
  },
  {
    id: 'luxury-classic',
    name: '💎 豪华品牌鉴赏',
    description: '沉浸式体验BBA及超豪华品牌魅力',
    halls: ['E1', 'W2'],
    type: 'indoor'
  },
  {
    id: 'family-choice',
    name: '🏠 家用性价比之选',
    description: '对比热门合资与国产高性价比车型',
    halls: ['W2', 'E2'],
    type: 'indoor'
  }
];

export const VR_CARS: VRCar[] = [
  {
    id: 'bmw-m235l',
    name: 'BMW M235L',
    brand: 'BMW',
    image: 'https://images.unsplash.com/photo-1555215695-3004980adade?auto=format&fit=crop&q=80&w=800',
    url: 'https://vr.justeasy.cn/view/176i97386o41cr38-1767386438.html'
  },
  {
    id: 'byd-han',
    name: 'BYD Han EV',
    brand: 'BYD',
    image: 'https://images.unsplash.com/photo-1620882379363-2947267155d9?auto=format&fit=crop&q=80&w=800',
    url: '#' // Placeholder
  },
  {
    id: 'tesla-model3',
    name: 'Model 3 Highland',
    brand: 'Tesla',
    image: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&q=80&w=800',
    url: '#' // Placeholder
  },
  {
    id: 'nio-et7',
    name: 'NIO ET7',
    brand: 'NIO',
    image: 'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?auto=format&fit=crop&q=80&w=800',
    url: '#' // Placeholder
  }
];