export interface School {
  slug: string;
  /** 平时大家怎么叫它，投票页上的大字 */
  short: string;
  name: string;
  zh: string;
  place: string;
  kind: "public" | "private";
  /** 底、字。取自各校官方品牌页，见下面的说明 */
  bg: string;
  fg: string;
}

type Row = [
  slug: string,
  short: string,
  name: string,
  zh: string,
  place: string,
  kind: School["kind"],
  bg: string,
  fg: string,
];

const W = "#ffffff";

// 2026-12-30 核对过：
// - 颜色来自各校官方品牌页。字色保证对比度在 4.5 以上，官方配色不够清楚时用白字；McGill 的红调深了一点。
// - 中文名参照教育部留学服务中心的认证院校库（yxcx.cscse.edu.cn），加利福尼亚简写成加州。
//   卡内基梅隆、范德堡、伦斯勒保留更通行的译名；罗格斯的校区名用它自己中文页的写法。
// slug 会写进数据库，上线后不要改。加学校、删学校直接改这张表。
const rows: Row[] = [
  ["mit", "MIT", "Massachusetts Institute of Technology", "麻省理工学院", "Cambridge, MA", "private", "#750014", W],
  ["stanford", "Stanford", "Stanford University", "斯坦福大学", "Stanford, CA", "private", "#8c1515", W],
  ["cmu", "Carnegie Mellon", "Carnegie Mellon University", "卡内基梅隆大学", "Pittsburgh, PA", "private", "#c41230", W],
  ["berkeley", "UC Berkeley", "University of California, Berkeley", "加州大学伯克利分校", "Berkeley, CA", "public", "#002676", "#fdb515"],
  ["uiuc", "UIUC", "University of Illinois Urbana-Champaign", "伊利诺伊大学香槟分校", "Urbana, IL", "public", "#13294b", "#ff5f05"],
  ["cornell", "Cornell", "Cornell University", "康奈尔大学", "Ithaca, NY", "private", "#b31b1b", W],
  ["uw", "UW Seattle", "University of Washington", "华盛顿大学", "Seattle, WA", "public", "#32006e", "#b7a57a"],
  ["gatech", "Georgia Tech", "Georgia Institute of Technology", "佐治亚理工学院", "Atlanta, GA", "public", "#051e39", "#b39051"],
  ["princeton", "Princeton", "Princeton University", "普林斯顿大学", "Princeton, NJ", "private", "#e77500", "#000000"],
  ["utaustin", "UT Austin", "University of Texas at Austin", "德克萨斯大学奥斯汀分校", "Austin, TX", "public", "#bf5700", W],
  ["caltech", "Caltech", "California Institute of Technology", "加州理工学院", "Pasadena, CA", "private", "#ff6c0c", "#000000"],
  ["umich", "Michigan", "University of Michigan", "密歇根大学", "Ann Arbor, MI", "public", "#00274c", "#ffcb05"],
  ["ucla", "UCLA", "University of California, Los Angeles", "加州大学洛杉矶分校", "Los Angeles, CA", "public", "#2774ae", W],
  ["ucsd", "UCSD", "University of California San Diego", "加州大学圣地亚哥分校", "La Jolla, CA", "public", "#182b49", "#ffcd00"],
  ["columbia", "Columbia", "Columbia University", "哥伦比亚大学", "New York, NY", "private", "#b9d9eb", "#0b2f66"],
  ["harvard", "Harvard", "Harvard University", "哈佛大学", "Cambridge, MA", "private", "#a51c30", W],
  ["yale", "Yale", "Yale University", "耶鲁大学", "New Haven, CT", "private", "#00356b", W],
  ["upenn", "UPenn", "University of Pennsylvania", "宾夕法尼亚大学", "Philadelphia, PA", "private", "#011f5b", W],
  ["brown", "Brown", "Brown University", "布朗大学", "Providence, RI", "private", "#4e3629", W],
  ["dartmouth", "Dartmouth", "Dartmouth College", "达特茅斯学院", "Hanover, NH", "private", "#00693e", W],
  ["wisc", "UW–Madison", "University of Wisconsin–Madison", "威斯康星大学麦迪逊分校", "Madison, WI", "public", "#c5050c", W],
  ["umd", "Maryland", "University of Maryland, College Park", "马里兰大学帕克分校", "College Park, MD", "public", "#e21833", W],
  ["purdue", "Purdue", "Purdue University", "普渡大学", "West Lafayette, IN", "public", "#000000", "#cfb991"],
  ["usc", "USC", "University of Southern California", "南加州大学", "Los Angeles, CA", "private", "#990000", "#ffcc00"],
  ["nyu", "NYU", "New York University", "纽约大学", "New York, NY", "private", "#57068c", W],
  ["umass", "UMass", "University of Massachusetts Amherst", "马萨诸塞大学阿默斯特分校", "Amherst, MA", "public", "#840028", W],
  ["northwestern", "Northwestern", "Northwestern University", "西北大学", "Evanston, IL", "private", "#4e2a84", W],
  ["duke", "Duke", "Duke University", "杜克大学", "Durham, NC", "private", "#00539b", W],
  ["rice", "Rice", "Rice University", "莱斯大学", "Houston, TX", "private", "#00205b", W],
  ["jhu", "Johns Hopkins", "Johns Hopkins University", "约翰霍普金斯大学", "Baltimore, MD", "private", "#002d72", W],
  ["northeastern", "Northeastern", "Northeastern University", "东北大学（美国）", "Boston, MA", "private", "#c8102e", W],
  ["uci", "UC Irvine", "University of California, Irvine", "加州大学尔湾分校", "Irvine, CA", "public", "#255799", "#fecc07"],
  ["ucdavis", "UC Davis", "University of California, Davis", "加州大学戴维斯分校", "Davis, CA", "public", "#022851", "#ffbf00"],
  ["ucsb", "UCSB", "University of California, Santa Barbara", "加州大学圣芭芭拉分校", "Santa Barbara, CA", "public", "#003660", "#febc11"],
  ["ucsc", "UCSC", "University of California, Santa Cruz", "加州大学圣克鲁斯分校", "Santa Cruz, CA", "public", "#003c6c", "#fdc700"],
  ["uchicago", "UChicago", "University of Chicago", "芝加哥大学", "Chicago, IL", "private", "#800000", W],
  ["uva", "UVA", "University of Virginia", "弗吉尼亚大学", "Charlottesville, VA", "public", "#232d4b", W],
  ["vt", "Virginia Tech", "Virginia Polytechnic Institute and State University", "弗吉尼亚理工大学", "Blacksburg, VA", "public", "#861f41", W],
  ["unc", "UNC", "University of North Carolina at Chapel Hill", "北卡罗莱纳大学教堂山分校", "Chapel Hill, NC", "public", "#4b9cd3", "#13294b"],
  ["osu", "Ohio State", "The Ohio State University", "俄亥俄州立大学", "Columbus, OH", "public", "#ba0c2f", W],
  ["psu", "Penn State", "Pennsylvania State University", "宾夕法尼亚州立大学", "University Park, PA", "public", "#001e44", W],
  ["rutgers", "Rutgers", "Rutgers University–New Brunswick", "罗格斯大学新不伦瑞克分校", "New Brunswick, NJ", "public", "#cc0033", W],
  ["stonybrook", "Stony Brook", "Stony Brook University", "纽约州立大学石溪分校", "Stony Brook, NY", "public", "#990000", W],
  ["umn", "Minnesota", "University of Minnesota Twin Cities", "明尼苏达大学双城分校", "Minneapolis, MN", "public", "#6d001f", "#ffcc33"],
  ["tamu", "Texas A&M", "Texas A&M University", "德克萨斯农工大学", "College Station, TX", "public", "#500000", W],
  ["asu", "Arizona State", "Arizona State University", "亚利桑那州立大学", "Tempe, AZ", "public", "#8c1d40", "#ffc627"],
  ["cuboulder", "CU Boulder", "University of Colorado Boulder", "科罗拉多大学博德分校", "Boulder, CO", "public", "#000000", "#cfb87c"],
  ["ncsu", "NC State", "North Carolina State University", "北卡罗莱纳州立大学", "Raleigh, NC", "public", "#cc0000", W],
  ["bu", "BU", "Boston University", "波士顿大学", "Boston, MA", "private", "#cc0000", W],
  ["washu", "WashU", "Washington University in St. Louis", "圣路易斯华盛顿大学", "St. Louis, MO", "private", "#ba0c2f", W],
  ["vanderbilt", "Vanderbilt", "Vanderbilt University", "范德堡大学", "Nashville, TN", "private", "#1c1c1c", "#cfae70"],
  ["notredame", "Notre Dame", "University of Notre Dame", "圣母大学", "Notre Dame, IN", "private", "#0c2340", "#ae9142"],
  ["hmc", "Harvey Mudd", "Harvey Mudd College", "哈维马德学院", "Claremont, CA", "private", "#000000", "#fdb913"],
  ["rpi", "RPI", "Rensselaer Polytechnic Institute", "伦斯勒理工学院", "Troy, NY", "private", "#d6001c", W],
  ["utah", "Utah", "University of Utah", "犹他大学", "Salt Lake City, UT", "public", "#be0000", W],
  ["ufl", "Florida", "University of Florida", "佛罗里达大学", "Gainesville, FL", "public", "#0021a5", W],
  ["toronto", "Toronto", "University of Toronto", "多伦多大学", "Toronto, ON", "public", "#1e3765", W],
  ["waterloo", "Waterloo", "University of Waterloo", "滑铁卢大学", "Waterloo, ON", "public", "#000000", "#fed34c"],
  ["ubc", "UBC", "University of British Columbia", "不列颠哥伦比亚大学", "Vancouver, BC", "public", "#002145", W],
  ["mcgill", "McGill", "McGill University", "麦吉尔大学", "Montréal, QC", "public", "#e61a2d", W],
];

export const schools: School[] = rows.map(([slug, short, name, zh, place, kind, bg, fg]) => ({
  slug,
  short,
  name,
  zh,
  place,
  kind,
  bg,
  fg,
}));

const bySlug = new Map(schools.map((school) => [school.slug, school]));

export const findSchool = (slug: string) => bySlug.get(slug);
