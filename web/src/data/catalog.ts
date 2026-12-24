export type ProductId = 'groundnut_1l' | 'sesame_1l' | 'coconut_1l' | 'siraazhi_5l';
export type MachineId = 'mara_chekku_01' | 'mara_chekku_02' | 'balaji_machine';
export type LightingMode = 'day' | 'sunset' | 'night';

export interface ProductInfo {
  id: ProductId;
  name: string;
  tamilName: string;
  brand: string;
  kind: 'bottle' | 'can';
  capColor: string;
  labelColor: string;
  labelAccent: string;
  oilColor: string;
  oilEmissive: string;
  sizes: string[];
  defaultSize: string;
  method: string;
  description: string;
  highlights: string[];
}

export interface MachineInfo {
  id: MachineId;
  name: string;
  subtitle: string;
  bay: string;
  description: string;
  highlights: string[];
}

export interface CameraViewMeta {
  id: string;
  label: string;
  cameraKey: string;
}

export const CAMERA_VIEWS: CameraViewMeta[] = [
  { id: 'front', label: 'Front', cameraKey: 'Cam_Front' },
  { id: 'oil_rack', label: 'Oil Rack', cameraKey: 'Cam_OilRack' },
  { id: 'hero_bottles', label: 'Hero Bottles', cameraKey: 'Cam_BottleCloseup' },
  { id: 'machines', label: 'Machines', cameraKey: 'Cam_Machines' },
  { id: 'office', label: 'Office', cameraKey: 'Cam_Office' },
  { id: 'cutaway', label: 'Cutaway', cameraKey: 'Cam_Cutaway' },
];

export const PRODUCTS: Record<ProductId, ProductInfo> = {
  groundnut_1l: {
    id: 'groundnut_1l',
    name: 'Wood-Pressed Groundnut Oil',
    tamilName: 'மரச்செக்கு கடலை எண்ணெய்',
    brand: 'Siraazhi · Vanur FPCL',
    kind: 'bottle',
    capColor: '#eab308',
    labelColor: '#dca51d',
    labelAccent: '#15803d',
    oilColor: '#d98a0a',
    oilEmissive: '#3b2400',
    sizes: ['500 ml', '1 L'],
    defaultSize: '1 L',
    method: 'Traditional Wooden Press (Mara Chekku)',
    description:
      'Cold-pressed from locally sourced Vanur groundnuts in our own wooden chekku unit. Naturally filtered without refining to retain aroma and nutrients.',
    highlights: ['Single-origin farmer-grown groundnuts', 'Zero heat refining or additives', 'Yellow-cap clear PET bottle showcase'],
  },
  sesame_1l: {
    id: 'sesame_1l',
    name: 'Wood-Pressed Gingelly (Sesame) Oil',
    tamilName: 'மரச்செக்கு நல்லெண்ணெய்',
    brand: 'Siraazhi · Vanur FPCL',
    kind: 'bottle',
    capColor: '#dc2626',
    labelColor: '#b92e14',
    labelAccent: '#fef08a',
    oilColor: '#942905',
    oilEmissive: '#290a00',
    sizes: ['500 ml', '1 L'],
    defaultSize: '1 L',
    method: 'Traditional Wooden Press (Mara Chekku)',
    description:
      'Rich amber sesame oil extracted slowly on our wooden pestle press, preserving natural antioxidants and traditional aroma for cooking and wellness.',
    highlights: ['Warm amber natural sesame color', 'Slow cold extraction process', 'Red-cap bottle row on the showcase rack'],
  },
  coconut_1l: {
    id: 'coconut_1l',
    name: 'Cold-Pressed Coconut Oil',
    tamilName: 'மரச்செக்கு தேங்காய் எண்ணெய்',
    brand: 'Siraazhi · Vanur FPCL',
    kind: 'bottle',
    capColor: '#16a34a',
    labelColor: '#1f8a3c',
    labelAccent: '#fef9c3',
    oilColor: '#e5ca45',
    oilEmissive: '#332d06',
    sizes: ['500 ml', '1 L'],
    defaultSize: '1 L',
    method: 'Cold Wood-Pressed from Dried Copra',
    description:
      'Pale golden coconut oil pressed cleanly from sun-dried copra sourced directly through our farmer producer members.',
    highlights: ['Clean pale-golden clarity', 'Multi-purpose culinary & hair use', 'Green-cap top row on the showcase rack'],
  },
  siraazhi_5l: {
    id: 'siraazhi_5l',
    name: 'Siraazhi 5L Family Can',
    tamilName: 'சீராழி 5 லிட்டர் கேன்',
    brand: 'Siraazhi · Vanur FPCL',
    kind: 'can',
    capColor: '#eab308',
    labelColor: '#1d8a3f',
    labelAccent: '#eab308',
    oilColor: '#d98a0a',
    oilEmissive: '#382100',
    sizes: ['5 L Can'],
    defaultSize: '5 L Can',
    method: 'Traditional Wooden Press (Mara Chekku)',
    description:
      'Bulk family-size handled 5-litre jerrycan stocked in the lower display bay for households, restaurants, and repeat customers.',
    highlights: ['Built-in carry handle', 'Bottom bay display showcase', 'Cost-effective family & retail pack'],
  },
};

export const MACHINES: Record<MachineId, MachineInfo> = {
  mara_chekku_01: {
    id: 'mara_chekku_01',
    name: 'Mara Chekku Press #1',
    subtitle: 'Foreground Wood-Pressed Oil Extraction Unit',
    bay: 'Manufacturing Bay — Front Right',
    description:
      'Heavy-duty blue steel rotary wooden oil press with a stainless-steel conical hopper, turned wooden pestle (ulakkai), rear drive motor, and direct oil discharge valve.',
    highlights: ['Low-RPM cold extraction', 'Stainless-steel hopper bowl', 'Direct collection spout with brass valve'],
  },
  mara_chekku_02: {
    id: 'mara_chekku_02',
    name: 'Mara Chekku Press #2',
    subtitle: 'Primary Rear Wood-Pressed Extraction Unit',
    bay: 'Manufacturing Bay — Back Center',
    description:
      'Coimbatore-built wood-pressed oil extraction machine positioned near the green rear service door with dedicated wall starter boxes and floor collection vessel.',
    highlights: ['Paired with wall-mounted electrical starters', 'Unheated natural oil output', 'Easy rear loading via green side door'],
  },
  balaji_machine: {
    id: 'balaji_machine',
    name: 'BALAJI Processing Unit',
    subtitle: 'Auxiliary Seed / Milling Cabinet Machine',
    bay: 'Manufacturing Bay — Rear Left',
    description:
      'Vertical dark-blue cabinet unit supporting raw-material handling and pre-processing alongside our two wood-pressed oil extraction units.',
    highlights: ['Compact vertical steel housing', 'Side belt pulley drive', 'Upper stainless-steel feed hopper'],
  },
};

export function matchProductId(objectName: string): ProductId | null {
  if (objectName.includes('Can_Siraazhi_5L') || objectName.includes('Hero_Preview_Siraazhi_5L')) {
    return 'siraazhi_5l';
  }
  if (objectName.includes('Coconut')) return 'coconut_1l';
  if (objectName.includes('Sesame')) return 'sesame_1l';
  if (objectName.includes('Groundnut')) return 'groundnut_1l';
  return null;
}

export function matchMachineId(objectName: string): MachineId | null {
  if (objectName.includes('Mara_Chekku_01')) return 'mara_chekku_01';
  if (objectName.includes('Mara_Chekku_02')) return 'mara_chekku_02';
  if (objectName.includes('BALAJI')) return 'balaji_machine';
  return null;
}
