/**
 * الدرجات الإضافية: خمس لكل قالب، فوق الثلاث الأساسية بـ catalog.ts (المجموع ثمانية).
 * كل سطر بيحدد ألوان المشهد والحبر، والباقي (النص الثانوي، الزر، الختم) بينحسب منهم بنفس قواعد الدرجات الأساسية.
 * درجة جديدة لمشهد حيّ بدها صورتين بـ public/templates (شوف README).
 */
import type { Shade } from './types';

type Four = [string, string, string, string];
type Three = [string, string, string];

/** خلط لونين hex. amount نسبة الأول */
function mix(a: string, b: string, amount: number) {
  const channel = (i: number) => Math.round(parseInt(a.slice(i, i + 2), 16) * amount + parseInt(b.slice(i, i + 2), 16) * (1 - amount));
  return `#${[1, 3, 5].map((i) => channel(i).toString(16).padStart(2, '0')).join('')}`;
}

interface Metal {
  gold?: string;
  light?: string;
  /** ألوان الريش أو البتلات جوّا الدعوة (tones 10–12) */
  petals?: Three;
}

/** مشهد غامق: top وdeep تدرّج الخلفية والختم، والكتابة فاتحة */
function dark(id: string, name: string, [top, deep]: [string, string], accent: string, scene: Four, { gold = '#DBB06A', light = '#FFF0CE', petals }: Metal = {}): Shade {
  const main = '#FFF6EE';
  return {
    id,
    name,
    bg: `linear-gradient(160deg,${top} 0%,${deep} 100%)`,
    main,
    accent,
    muted: mix(main, top, 0.86),
    btnBg: accent,
    btnFg: deep,
    tones: [...scene, gold, light, top, deep, deep, ...(petals ?? [])],
  };
}

/** مشهد فاتح: ورق وحبر */
function paper(id: string, name: string, [top, bottom]: [string, string], ink: string, accent: string, scene: Four, { gold = '#B58A3C', light = '#E9D6AC' }: Metal = {}): Shade {
  return {
    id,
    name,
    bg: `linear-gradient(160deg,${top} 0%,${bottom} 100%)`,
    main: ink,
    accent,
    muted: mix(ink, top, 0.8),
    btnBg: ink,
    btnFg: top,
    tones: [...scene, gold, light, accent, ink, top],
  };
}

/** نقش العمر. door: البوابة، لمعتها، ظلها. metal: ذهب فاتح وغامق */
function emblem(id: string, name: string, door: Three, main: string, accent: string, btn: [string, string], metal: [string, string]): Shade {
  const [base, sheen, shadow] = door;
  return { id, name, bg: `radial-gradient(circle at 50% 30%,${sheen} 0%,${base} 60%,${shadow} 100%)`, main, accent, muted: mix(main, base, 0.88), btnBg: btn[0], btnFg: btn[1], tones: [...door, ...metal] };
}

/** قماش سادة: التطريز (tones خيوط) والطرحة (tones القماش والدانتيل) */
const cloth = (id: string, name: string, bg: string, main: string, accent: string, btn: [string, string], tones: string[]): Shade => ({ id, name, bg, main, accent, muted: mix(main, bg, 0.86), btnBg: btn[0], btnFg: btn[1], tones });

const LIST: Shade[] = [
  emblem('emblem-emerald', 'زمرد وذهب', ['#0C3B2C', '#14614A', '#041C14'], '#FFF6E2', '#F0CA84', ['#F0CA84', '#06241A'], ['#FFF0C8', '#94702A']),
  emblem('emblem-navy', 'كحلي وذهب', ['#122650', '#1E3C7A', '#070F26'], '#FFF6E8', '#EDC57E', ['#EDC57E', '#0A1430'], ['#FFF1CE', '#94702E']),
  emblem('emblem-burgundy', 'عنابي وذهب', ['#4E0C1A', '#7C1A2E', '#23040A'], '#FFF4EA', '#F2C27A', ['#F2C27A', '#2C060D'], ['#FFEFC8', '#9C6A2A']),
  emblem('emblem-rose', 'وردي وذهب', ['#F6E2DE', '#FFF8F6', '#DFBAB3'], '#53202A', '#7E3340', ['#6B2836', '#FFF4F0'], ['#D49A62', '#8A4E32']),
  emblem('emblem-sage', 'مريمية وذهب', ['#E6ECDC', '#FBFDF6', '#BFCBB0'], '#23382A', '#5E4F16', ['#2C4633', '#F8FBF0'], ['#CDA24A', '#6E5418']),

  cloth('tatreez-olive', 'زيتوني على كتّان', '#F7F3E4', '#23401F', '#3F6B2E', ['#2F5526', '#FFFFFF'], ['#4A7A34', '#23401F', '#C98A22']),
  cloth('tatreez-plum', 'موف على أبيض', '#FAF1F3', '#4E0233', '#820355', ['#820355', '#FFFFFF'], ['#9A0D6D', '#4E0233', '#D08A1E']),
  cloth('tatreez-turquoise', 'فيروزي ومرجاني', '#F2F5F0', '#0F4248', '#14707A', ['#125C64', '#FFFFFF'], ['#178490', '#0F4248', '#D9713A']),
  cloth('tatreez-navy', 'ثوب كحلي', '#121B33', '#F7F1E2', '#F0B84E', ['#E8AF45', '#121B33'], ['#E2A63C', '#F0D9A0', '#D8455A']),
  cloth('tatreez-burgundy', 'ثوب عنابي', '#4A0E1B', '#FFF3E2', '#F3C06A', ['#F3C06A', '#4A0E1B'], ['#F0B04A', '#FFE3AE', '#E8707C']),

  cloth('veil-sky', 'سماوي', '#A9BFD3', '#1B3048', '#234A74', ['#22456B', '#FFFFFF'], ['#FAFCFF', '#FDFEFF']),
  cloth('veil-lavender', 'لافندر', '#BFB0D2', '#332049', '#533180', ['#472A6C', '#FFFFFF'], ['#FCFAFF', '#FEFDFF']),
  cloth('veil-ivory', 'عاجي', '#E2D6C1', '#40301A', '#6E4E1C', ['#573D16', '#FFFFFF'], ['#FFFDF8', '#FFFFFF']),
  cloth('veil-peach', 'خوخي', '#E6B79C', '#4E2414', '#7A361B', ['#6C2F18', '#FFFFFF'], ['#FFFAF5', '#FFFDFA']),
  cloth('veil-turquoise', 'فيروزي هادئ', '#9CC2BE', '#12383A', '#184F52', ['#164A4D', '#FFFFFF'], ['#F9FFFD', '#FCFFFE']),

  dark('velvet-navy', 'كحلي', ['#1E3A7A', '#0A1638'], '#F1CB80', ['#15306E', '#E2B25C', '#0A1638', '#FFE2B0']),
  dark('velvet-black', 'أسود ملكي', ['#3C353A', '#100D10'], '#EFC878', ['#2E282D', '#E2B25C', '#100D10', '#FFDFA8']),
  dark('velvet-petrol', 'بترولي', ['#0F5C68', '#04232A'], '#F1CC86', ['#0B5360', '#E2B25C', '#04232A', '#FFE6B8']),
  dark('velvet-violet', 'بنفسجي', ['#4E2A86', '#1D0D3A'], '#F2CB86', ['#45217C', '#E4B663', '#1B0B38', '#FFE0B4']),
  dark('velvet-rose', 'وردي عتيق', ['#96435E', '#45152A'], '#FBD9A4', ['#A8506C', '#EBC07A', '#45152A', '#FFE0C0']),

  dark('candles-emerald', 'زمردي', ['#1B5444', '#08211A'], '#FFCB80', ['#103A2E', '#FFB04F', '#F3E8CC', '#FFCF82']),
  dark('candles-wine', 'نبيذي', ['#6A1F35', '#260811'], '#FFC88A', ['#421021', '#FFA552', '#F6E2D0', '#FFC584']),
  dark('candles-indigo', 'كحلي', ['#2A3B7C', '#0C1232'], '#FFCE8C', ['#18224F', '#FFAE58', '#F2E6D6', '#FFD08A']),
  dark('candles-rose', 'ورد الغسق', ['#8A4668', '#371527'], '#FFD2B4', ['#5C2A42', '#FFB184', '#F8E6DE', '#FFD0B4']),
  dark('candles-charcoal', 'فحمي وذهب', ['#3B3940', '#121114'], '#FFC974', ['#232127', '#FFAC48', '#F2E6D0', '#FFCB74']),

  paper('court-rose', 'حجر وردي', ['#F6E7DE', '#E9D3C8'], '#54232A', '#8E3F48', ['#F1DFD5', '#B57068', '#5E2F28', '#5A7F4C']),
  paper('court-blue', 'أزرق البحر', ['#F0EEE6', '#D8DDDD'], '#1C3347', '#2C5A7C', ['#EDEBE2', '#4F7590', '#4A3424', '#5A8258']),
  paper('court-sand', 'رملي', ['#F7EEDC', '#ECDEC2'], '#4B3516', '#7C5517', ['#F5EBD8', '#C9A468', '#7A5230', '#6A8A4C']),
  paper('court-wine', 'عنابي', ['#F5EBDF', '#E6D6C6'], '#451019', '#7E2230', ['#F0E4D4', '#7A2C34', '#3E1C16', '#55784A']),
  paper('court-plum', 'بنفسجي', ['#F4EDF0', '#E1D5DC'], '#3A1B3C', '#6A3A6E', ['#EFE6E6', '#7C5684', '#44283A', '#5C7E54']),

  paper('marble-ivory', 'عاجي وذهب', ['#FCF7EE', '#F4EBDB'], '#46300F', '#80560F', ['#F8F0E2', '#CF9A3E', '#B9A68A', '#E2D3BA']),
  paper('marble-rose', 'وردي', ['#FBEEEC', '#F3DEDB'], '#5A1F2E', '#93384C', ['#F6E0DD', '#C98F4A', '#C08E8E', '#E6C4C0']),
  paper('marble-gray', 'رمادي', ['#F3F4F6', '#E1E4E8'], '#262B33', '#6B5320', ['#DADDE2', '#C99A48', '#7E858F', '#B4BAC4']),
  dark('marble-navy', 'كحلي', ['#26406F', '#0C1830'], '#EFCA82', ['#182C52', '#E0AA4A', '#6C86B4', '#070F20']),
  dark('marble-plum', 'موف Momento', ['#7A1152', '#2E0620'], '#F3CA84', ['#560A3A', '#E4AE50', '#B0689A', '#20041A']),

  dark('sea-gold', 'أصيل ذهبي', ['#8A4E2E', '#47230F'], '#FFE0A6', ['#7C4A3C', '#F6B870', '#5A5350', '#FFD488']),
  dark('sea-turquoise', 'فجر فيروزي', ['#1F6A74', '#0B3841'], '#FFE0B4', ['#1E6672', '#F5C9A0', '#1F6470', '#FFDCA6']),
  dark('sea-crimson', 'شفق قرمزي', ['#8E2F44', '#431020'], '#FFD6A4', ['#6E2440', '#F58F70', '#4A3450', '#FFC07E']),
  dark('sea-lavender', 'لافندر', ['#5F509A', '#2C2256'], '#FFDFC4', ['#5A4E96', '#F0BCC8', '#46508A', '#FFD9BE']),
  dark('sea-moon', 'ضوء القمر', ['#263463', '#0B1230'], '#F6E6BC', ['#121C44', '#7888B8', '#16264A', '#F4ECD0']),

  dark('crystal-emerald', 'زمردي', ['#1C6048', '#07261B'], '#F2D08E', ['#0E3F2E', '#E2BC72', '#EAFFF4', '#C4F5DA']),
  dark('crystal-ruby', 'ياقوتي', ['#8A1F36', '#320812'], '#F5CB88', ['#560F20', '#E8B968', '#FFE9EA', '#FFC0B8']),
  dark('crystal-rose', 'وردي', ['#8F4C65', '#40182B'], '#FFD9B8', ['#7A3D55', '#EFC292', '#FFF0F0', '#FFD0D0']),
  dark('crystal-silver', 'فضّي', ['#5B6270', '#23272F'], '#E2E7F0', ['#3C424E', '#C9CEDA', '#F6F9FF', '#DCE6F8'], { gold: '#C3C9D6', light: '#F4F6FA' }),
  dark('crystal-violet', 'بنفسجي', ['#553494', '#1D0E3C'], '#F0D3A0', ['#321C62', '#DCC08C', '#F1EAFF', '#CDBBFF']),

  paper('silk-champagne', 'شمبانيا', ['#FCF3E2', '#F3E4C8'], '#4A3110', '#80560F', ['#E6CB9C', '#FFF6E0', '#9C7840', '#FFF8EC']),
  paper('silk-sage', 'مريمية', ['#F6F8F0', '#E6EBDC'], '#263A2A', '#46694C', ['#C4D0B6', '#FAFFF2', '#718464', '#FDFDF6']),
  paper('silk-lavender', 'لافندر', ['#F8F4FC', '#EAE2F2'], '#38244F', '#6A4A90', ['#D3C4E4', '#FCF7FF', '#84709E', '#FDFAFF']),
  paper('silk-sky', 'سماوي', ['#F4F9FD', '#E1EBF4'], '#1C3550', '#2F6090', ['#BDD1E6', '#F8FDFF', '#6683A4', '#FCFDFF']),
  dark('silk-plum', 'موف Momento', ['#861458', '#33051F'], '#F5CC86', ['#86165C', '#F6B9DC', '#2C041C', '#FFF4F2']),

  paper('mashrabiya-green', 'أخضر الدار', ['#FBF8EA', '#F0EAD2'], '#17382A', '#2C6647', ['#2F6048', '#FFF5D8', '#E6DFC0', '#7FA05C']),
  paper('mashrabiya-wine', 'عنابي', ['#FFF5EC', '#F5E3D4'], '#4C121E', '#8A2638', ['#74202E', '#FFEFD8', '#EBCDB6', '#8A9A5C']),
  paper('mashrabiya-honey', 'عسلي', ['#FFF8E6', '#F8EACB'], '#4A2C0A', '#84510E', ['#B07A38', '#FFF2CC', '#F0D8A4', '#86A058']),
  paper('mashrabiya-violet', 'بنفسجي', ['#FBF5FA', '#EEE2EC'], '#3A1C44', '#6C3C7C', ['#5E3A6C', '#FFF0E6', '#E2CEDC', '#8C9A78']),
  paper('mashrabiya-white', 'أبيض', ['#FFFDF8', '#F5F0E6'], '#3A3226', '#765C2C', ['#D8CDBA', '#FFF8E6', '#E0D2B8', '#8CA678']),

  paper('envelope-plum', 'موف Momento', ['#FFFAF8', '#F5EAEE'], '#4E0233', '#820355', ['#E6CFDC', '#6A0A48', '#D6A850', '#FFFBF7']),
  paper('envelope-blush', 'وردي', ['#FFF8F5', '#F9E8E2'], '#5A2230', '#9A3F55', ['#EFC9C6', '#A4566A', '#D2A45C', '#FFFAF6']),
  paper('envelope-black', 'أسود وذهب', ['#FBF7EE', '#EFE8D9'], '#221C18', '#76551A', ['#332D30', '#5A4522', '#DDB25E', '#FBF7EE']),
  paper('envelope-emerald', 'زمردي', ['#FBFAF1', '#EFEBDA'], '#10382C', '#1F6650', ['#1F5B49', '#0C3027', '#D8AC54', '#FBFAF1']),
  paper('envelope-lavender', 'لافندر', ['#FBF8FD', '#EEE7F4'], '#35244F', '#64478E', ['#CFC2E0', '#4B3670', '#CFA85E', '#FCFAFE']),

  dark('lanterns-plum', 'موف Momento', ['#7A1152', '#2A0620'], '#FFCB94', ['#2E0828', '#F08A4A', '#8A2A62', '#FFC27A']),
  dark('lanterns-turquoise', 'فيروزي', ['#1A5C6C', '#06242E'], '#FFD092', ['#07303C', '#F29A48', '#2C7480', '#FFCB80']),
  dark('lanterns-crimson', 'قرمزي', ['#7C2232', '#2A0810'], '#FFC98E', ['#340C18', '#F07A3A', '#8A3440', '#FFB868']),
  dark('lanterns-amber', 'عنبر', ['#6E4220', '#281406'], '#FFCF8A', ['#301A0C', '#F0903A', '#8E5A30', '#FFC670']),
  dark('lanterns-rose', 'وردي الغروب', ['#8F4A67', '#431A30'], '#FFDDB8', ['#6A3450', '#FF9670', '#E8A0A0', '#FFDAA8']),

  dark('rosewater-violet', 'بنفسجي ووردي', ['#5A3A8E', '#21103E'], '#FFD8E4', ['#4A2E80', '#F4EEFF', '#F0A8C8', '#E6E0F0'], { petals: ['#B85A8C', '#FFC4DC', '#B85A8C'] }),
  dark('rosewater-navy', 'كحلي وأحمر', ['#233F72', '#0A1734'], '#FFD6B8', ['#17305E', '#E8F2FF', '#D8304A', '#DCE2EC'], { petals: ['#98182E', '#F0707E', '#98182E'] }),
  dark('rosewater-rose', 'وردي وأبيض', ['#96435F', '#47152A'], '#FFE2D2', ['#9A4A68', '#FFF2F2', '#FFE4E0', '#F4E0DC'], { petals: ['#D0A0A0', '#FFF6F2', '#D0A0A0'] }),
  dark('rosewater-sage', 'مريمية وعاجي', ['#4F6A4E', '#22331F'], '#FCE6BC', ['#55705A', '#FAFFF0', '#FFF2DC', '#ECEAD8'], { petals: ['#CDB48C', '#FFF9EC', '#CDB48C'] }),
  dark('rosewater-wine', 'نبيذي وذهبي', ['#7C1E34', '#2E0812'], '#FFD79C', ['#641628', '#FFF0E6', '#F2BE6A', '#F0DCD0'], { petals: ['#BC8030', '#FFDFA0', '#BC8030'] }),

  dark('peacock-emerald', 'زمردي', ['#10603A', '#04220F'], '#EFC873', ['#052A18', '#DDB04C', '#178A50', '#0E4A6A'], { petals: ['#178A50', '#46C088', '#0E4A6A'] }),
  dark('peacock-royal', 'أزرق ملكي', ['#1C3C92', '#081438'], '#F2CB7C', ['#0A1840', '#DDB050', '#2458C4', '#4A1A8A'], { petals: ['#2458C4', '#6C9CF0', '#4A1A8A'] }),
  dark('peacock-ruby', 'ياقوتي', ['#8A1A30', '#30060E'], '#F6C87E', ['#32080F', '#E6B050', '#B42840', '#5A0C3C'], { petals: ['#B42840', '#EC6C7C', '#5A0C3C'] }),
  dark('peacock-ivory', 'طاووس عاجي', ['#6E593D', '#33271A'], '#F4DBA4', ['#4A3B28', '#E6C684', '#D8CCB4', '#6E5434'], { petals: ['#D8CCB4', '#FFF8E8', '#8E7046'] }),
  dark('peacock-violet', 'بنفسجي', ['#533094', '#1A0C38'], '#F3CE88', ['#1E0F40', '#E2B458', '#6A3CC0', '#16308E'], { petals: ['#6A3CC0', '#A684F0', '#16308E'] }),

  paper('dome-emerald', 'ذهب وزمرد', ['#FCFAEE', '#F1EBD6'], '#12402E', '#1C6A4A', ['#D8A84C', '#1C7050', '#9CCFE4', '#3A2C12']),
  paper('dome-ruby', 'ذهب وياقوت', ['#FFF8EE', '#F6E9D8'], '#4E1220', '#8A2236', ['#D8A650', '#8A2236', '#F4CDB4', '#43161A']),
  paper('dome-plum', 'ذهب وموف', ['#FFF8FA', '#F5E8EE'], '#4E0233', '#820355', ['#DDAE5E', '#820355', '#E6C4E4', '#3E0C2C']),
  paper('dome-silver', 'فضّي وأزرق', ['#F8F9FC', '#E9ECF2'], '#263246', '#44597C', ['#B8BFCC', '#4C6488', '#BCD6F0', '#2C3444'], { gold: '#8791A5', light: '#DCDFE6' }),
  paper('dome-amber', 'ذهب وكهرمان', ['#FFF9EC', '#F8ECCF'], '#4C2E08', '#84540A', ['#E0AE50', '#B4701E', '#F8DCA8', '#4A2A0C']),

  paper('arches-rose', 'حجر وردي', ['#FFF7F2', '#F8E6DD'], '#58212A', '#96404C', ['#E4BFB0', '#9A4E54', '#D8A45C', '#FFD8C0']),
  paper('arches-wine', 'عنابي', ['#FFF7EC', '#F5E6D2'], '#4A121A', '#862432', ['#E2CCAA', '#74222C', '#D8A448', '#FFD69A']),
  paper('arches-turquoise', 'فيروزي', ['#F8FBF8', '#E8EFEA'], '#103F46', '#1B6670', ['#CFD8CC', '#23707A', '#D6AC58', '#FFE4B4']),
  paper('arches-violet', 'بنفسجي', ['#FBF7FC', '#EEE5F0'], '#38204A', '#684084', ['#CDC0D2', '#5C3E72', '#D4AA5C', '#FFDDBC']),
  paper('arches-white', 'حجر أبيض', ['#FFFDF8', '#F6F0E4'], '#3C3020', '#7A5A22', ['#EEE6D6', '#C2A878', '#D6A84C', '#FFE6B8']),

  dark('jouri-yellow', 'أصفر', ['#655519', '#2A220A'], '#FFE09A', ['#FFC94A', '#FFF2B8', '#D07A1A', '#332A0E'], { petals: ['#D89A28', '#FFEBA8', '#F0BC4C'] }),
  dark('jouri-coral', 'مرجاني', ['#8A3A2C', '#35100A'], '#FFD2AC', ['#FF7E5C', '#FFD8C0', '#B8301C', '#3A140E'], { petals: ['#D85A3C', '#FFC0A4', '#F08468'] }),
  dark('jouri-lavender', 'لافندر', ['#57407E', '#21153A'], '#F0D6F8', ['#B898E0', '#F4E8FF', '#6A3CA0', '#261A42'], { petals: ['#8E68C0', '#E4D0FA', '#AE8CDC'] }),
  dark('jouri-wine', 'نبيذي داكن', ['#5C1430', '#1E0510'], '#F4C0A4', ['#7E0F34', '#E07090', '#2C0212', '#1C0810'], { petals: ['#7A1434', '#E88098', '#A02A50'] }),
  dark('jouri-peach', 'خوخي', ['#3E5A5A', '#152626'], '#FFD9BC', ['#FFBE98', '#FFF0E2', '#E07A5C', '#1E3232'], { petals: ['#E09874', '#FFE4D0', '#F6B894'] }),
];

export const MORE_SHADES: Record<string, Shade> = Object.fromEntries(LIST.map((shade) => [shade.id, shade]));

/** معرّفات الدرجات الإضافية لعيلة وحدة، مثلاً velvet */
export const moreOf = (family: string) => LIST.filter((shade) => shade.id.startsWith(`${family}-`)).map((shade) => shade.id);
