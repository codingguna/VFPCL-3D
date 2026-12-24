export type ProductId = 'groundnut_1l' | 'sesame_1l' | 'coconut_1l' | 'siraazhi_5l';
export type MachineId =
  | 'wood_pressed_01'
  | 'wood_pressed_02'
  | 'coconut_crusher_screw'
  | 'iron_expeller';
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
  { id: 'oil_rack', label: 'Oil Racks', cameraKey: 'Cam_OilRack' },
  { id: 'hero_bottles', label: 'Hero Bottles', cameraKey: 'Cam_BottleCloseup' },
  { id: 'machines', label: 'Machines', cameraKey: 'Cam_Machines' },
  { id: 'office', label: 'Office', cameraKey: 'Cam_Office' },
  { id: 'storage', label: 'Storage', cameraKey: 'Cam_Storage' },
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
    highlights: ['Warm amber natural sesame color', 'Slow cold extraction process', 'Red-cap bottle row across all 3 racks'],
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
    method: 'Screw-Crushed Copra & Cold Wood-Pressed',
    description:
      'Pale golden coconut oil prepared from sun-dried copra processed on our screw-type coconut crusher and cold wood-pressed on site.',
    highlights: ['Clean pale-golden clarity', 'Multi-purpose culinary & hair use', 'Green-cap top row across all 3 racks'],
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
      'Bulk family-size handled 5-litre jerrycan stocked in the lower display bays for households, restaurants, and repeat customers.',
    highlights: ['Built-in carry handle', 'Bottom bay display showcase', 'Cost-effective family & retail pack'],
  },
};

export const MACHINES: Record<MachineId, MachineInfo> = {
  wood_pressed_01: {
    id: 'wood_pressed_01',
    name: 'Wood-Pressed Oil Machine #1',
    subtitle: 'Traditional Mara Chekku Press (Black Mark)',
    bay: 'Machine Bay — Front Outer Wall',
    description:
      'Blue steel rotary wooden oil press with a stainless-steel conical hopper, turned wooden pestle (ulakkai), rear motor drive, and brass oil discharge valve.',
    highlights: ['Low-RPM cold wooden extraction', 'Preserves natural aroma & nutrients', 'Direct floor collection pot'],
  },
  wood_pressed_02: {
    id: 'wood_pressed_02',
    name: 'Wood-Pressed Oil Machine #2',
    subtitle: 'Traditional Mara Chekku Press (Black Mark)',
    bay: 'Machine Bay — Middle Outer Wall',
    description:
      'Second wood-pressed extraction unit lined up beside press #1 next to the bay windows, allowing parallel batches of groundnut and sesame oil.',
    highlights: ['Parallel cold-press batch capacity', 'Unheated natural oil extraction', 'Wall-mounted electrical starter control'],
  },
  coconut_crusher_screw: {
    id: 'coconut_crusher_screw',
    name: 'Coconut Crusher (Screw Type)',
    subtitle: 'Copra / Coconut Screw Crusher (Yellow Mark)',
    bay: 'Machine Bay — Rear Outer Wall',
    description:
      'Heavy-duty yellow-framed screw-type coconut crusher with a flared stainless-steel feed hopper, horizontal flanged screw barrel, flywheel belt drive, and direct discharge chute.',
    highlights: ['Efficient dried copra pre-crushing', 'Horizontal screw-barrel extrusion', 'Feeds into green collection bin'],
  },
  iron_expeller: {
    id: 'iron_expeller',
    name: 'Iron Oil Expeller',
    subtitle: 'Heavy Cast-Iron Expeller (Red Mark)',
    bay: 'Machine Bay — Center Back Wall',
    description:
      'Industrial iron oil expeller positioned in front of the storage divider wall with a slatted pressing cage, heavy cast-iron gearbox & flywheel, tall seed hopper, oil drip tray, and stainless collection tank.',
    highlights: ['High-throughput iron pressing cage', 'Dedicated cake discharge nozzle', 'Positioned next to both storage room doors'],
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
  if (objectName.includes('Wood_Pressed_01')) return 'wood_pressed_01';
  if (objectName.includes('Wood_Pressed_02')) return 'wood_pressed_02';
  if (objectName.includes('Coconut_Crusher_Screw') || objectName.startsWith('CC_')) return 'coconut_crusher_screw';
  if (objectName.includes('Iron_Expeller') || objectName.startsWith('EX_')) return 'iron_expeller';
  return null;
}
