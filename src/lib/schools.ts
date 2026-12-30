export interface School {
  slug: string;
  /** 三角旗上的缩写 */
  short: string;
  name: string;
  zh: string;
  place: string;
  kind: "公立" | "私立";
  /** 近似校色：旗面、字 */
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

// slug 会写进数据库，上线后不要改。加学校、删学校直接改这张表。
const rows: Row[] = [
  ["mit", "MIT", "Massachusetts Institute of Technology", "麻省理工学院", "Cambridge, MA", "私立", "#750014", W],
  ["stanford", "STANFORD", "Stanford University", "斯坦福大学", "Stanford, CA", "私立", "#8c1515", W],
  ["cmu", "CMU", "Carnegie Mellon University", "卡内基梅隆大学", "Pittsburgh, PA", "私立", "#c41230", W],
  ["berkeley", "BERKELEY", "UC Berkeley", "加州大学伯克利分校", "Berkeley, CA", "公立", "#003262", "#fdb515"],
  ["uiuc", "UIUC", "University of Illinois Urbana-Champaign", "伊利诺伊大学香槟分校", "Urbana, IL", "公立", "#13294b", "#ff7a33"],
  ["cornell", "CORNELL", "Cornell University", "康奈尔大学", "Ithaca, NY", "私立", "#b31b1b", W],
  ["uw", "UW", "University of Washington", "华盛顿大学", "Seattle, WA", "公立", "#32006e", "#e8d3a2"],
  ["gatech", "GA TECH", "Georgia Institute of Technology", "佐治亚理工学院", "Atlanta, GA", "公立", "#003057", "#d6c58a"],
  ["princeton", "PRINCETON", "Princeton University", "普林斯顿大学", "Princeton, NJ", "私立", "#e77500", "#111111"],
  ["utaustin", "TEXAS", "University of Texas at Austin", "得克萨斯大学奥斯汀分校", "Austin, TX", "公立", "#bf5700", W],
  ["caltech", "CALTECH", "California Institute of Technology", "加州理工学院", "Pasadena, CA", "私立", "#ff6c0c", "#111111"],
  ["umich", "MICHIGAN", "University of Michigan", "密歇根大学安娜堡分校", "Ann Arbor, MI", "公立", "#00274c", "#ffcb05"],
  ["ucla", "UCLA", "UC Los Angeles", "加州大学洛杉矶分校", "Los Angeles, CA", "公立", "#1a5a88", "#ffd100"],
  ["ucsd", "UCSD", "UC San Diego", "加州大学圣迭戈分校", "La Jolla, CA", "公立", "#182b49", "#ffcd00"],
  ["columbia", "COLUMBIA", "Columbia University", "哥伦比亚大学", "New York, NY", "私立", "#b9d9eb", "#0b2f66"],
  ["harvard", "HARVARD", "Harvard University", "哈佛大学", "Cambridge, MA", "私立", "#a51c30", W],
  ["yale", "YALE", "Yale University", "耶鲁大学", "New Haven, CT", "私立", "#00356b", W],
  ["upenn", "PENN", "University of Pennsylvania", "宾夕法尼亚大学", "Philadelphia, PA", "私立", "#011f5b", W],
  ["brown", "BROWN", "Brown University", "布朗大学", "Providence, RI", "私立", "#4e3629", W],
  ["dartmouth", "DARTMOUTH", "Dartmouth College", "达特茅斯学院", "Hanover, NH", "私立", "#00693e", W],
  ["wisc", "WISCONSIN", "University of Wisconsin–Madison", "威斯康星大学麦迪逊分校", "Madison, WI", "公立", "#c5050c", W],
  ["umd", "MARYLAND", "University of Maryland", "马里兰大学帕克分校", "College Park, MD", "公立", "#c8102e", "#ffe27a"],
  ["purdue", "PURDUE", "Purdue University", "普渡大学", "West Lafayette, IN", "公立", "#1a1a1a", "#cfb991"],
  ["usc", "USC", "University of Southern California", "南加州大学", "Los Angeles, CA", "私立", "#990000", "#ffcc00"],
  ["nyu", "NYU", "New York University", "纽约大学", "New York, NY", "私立", "#57068c", W],
  ["umass", "UMASS", "UMass Amherst", "马萨诸塞大学阿默斯特分校", "Amherst, MA", "公立", "#881c1c", W],
  ["northwestern", "N'WESTERN", "Northwestern University", "西北大学", "Evanston, IL", "私立", "#4e2a84", W],
  ["duke", "DUKE", "Duke University", "杜克大学", "Durham, NC", "私立", "#00539b", W],
  ["rice", "RICE", "Rice University", "莱斯大学", "Houston, TX", "私立", "#00205b", W],
  ["jhu", "HOPKINS", "Johns Hopkins University", "约翰斯·霍普金斯大学", "Baltimore, MD", "私立", "#002d72", W],
  ["northeastern", "NEU", "Northeastern University", "东北大学（美国）", "Boston, MA", "私立", "#c8102e", W],
  ["uci", "UCI", "UC Irvine", "加州大学欧文分校", "Irvine, CA", "公立", "#005a94", "#ffd200"],
  ["ucdavis", "UC DAVIS", "UC Davis", "加州大学戴维斯分校", "Davis, CA", "公立", "#022851", "#ffbf00"],
  ["ucsb", "UCSB", "UC Santa Barbara", "加州大学圣塔芭芭拉分校", "Santa Barbara, CA", "公立", "#003660", "#febc11"],
  ["ucsc", "UCSC", "UC Santa Cruz", "加州大学圣克鲁兹分校", "Santa Cruz, CA", "公立", "#003c6c", "#fdc700"],
  ["uchicago", "CHICAGO", "University of Chicago", "芝加哥大学", "Chicago, IL", "私立", "#800000", W],
  ["uva", "VIRGINIA", "University of Virginia", "弗吉尼亚大学", "Charlottesville, VA", "公立", "#232d4b", "#ff9a4d"],
  ["vt", "VA TECH", "Virginia Tech", "弗吉尼亚理工大学", "Blacksburg, VA", "公立", "#630031", W],
  ["unc", "UNC", "UNC Chapel Hill", "北卡罗来纳大学教堂山分校", "Chapel Hill, NC", "公立", "#7bafd4", "#13294b"],
  ["osu", "OHIO ST", "Ohio State University", "俄亥俄州立大学", "Columbus, OH", "公立", "#ba0c2f", W],
  ["psu", "PENN ST", "Penn State University", "宾州州立大学", "University Park, PA", "公立", "#001e44", W],
  ["rutgers", "RUTGERS", "Rutgers University–New Brunswick", "罗格斯大学新布朗斯维克分校", "New Brunswick, NJ", "公立", "#cc0033", W],
  ["stonybrook", "STONY BRK", "Stony Brook University", "石溪大学", "Stony Brook, NY", "公立", "#990000", W],
  ["umn", "MINNESOTA", "University of Minnesota Twin Cities", "明尼苏达大学双城分校", "Minneapolis, MN", "公立", "#7a0019", "#ffcc33"],
  ["tamu", "TEXAS A&M", "Texas A&M University", "得克萨斯农工大学", "College Station, TX", "公立", "#500000", W],
  ["asu", "ASU", "Arizona State University", "亚利桑那州立大学", "Tempe, AZ", "公立", "#8c1d40", "#ffc627"],
  ["cuboulder", "COLORADO", "University of Colorado Boulder", "科罗拉多大学博尔德分校", "Boulder, CO", "公立", "#1a1a1a", "#cfb87c"],
  ["ncsu", "NC STATE", "North Carolina State University", "北卡罗来纳州立大学", "Raleigh, NC", "公立", "#cc0000", W],
  ["bu", "BU", "Boston University", "波士顿大学", "Boston, MA", "私立", "#cc0000", W],
  ["washu", "WASHU", "Washington University in St. Louis", "圣路易斯华盛顿大学", "St. Louis, MO", "私立", "#a51417", W],
  ["vanderbilt", "VANDY", "Vanderbilt University", "范德堡大学", "Nashville, TN", "私立", "#1c1c1c", "#cfae70"],
  ["notredame", "NOTRE DAME", "University of Notre Dame", "圣母大学", "Notre Dame, IN", "私立", "#0c2340", "#d6ad3a"],
  ["hmc", "MUDD", "Harvey Mudd College", "哈维穆德学院", "Claremont, CA", "私立", "#1a1a1a", "#eaaa00"],
  ["rpi", "RPI", "Rensselaer Polytechnic Institute", "伦斯勒理工学院", "Troy, NY", "私立", "#c8001a", W],
  ["utah", "UTAH", "University of Utah", "犹他大学", "Salt Lake City, UT", "公立", "#be0000", W],
  ["ufl", "FLORIDA", "University of Florida", "佛罗里达大学", "Gainesville, FL", "公立", "#0021a5", W],
  ["toronto", "TORONTO", "University of Toronto", "多伦多大学", "Toronto, ON", "公立", "#1e3765", W],
  ["waterloo", "WATERLOO", "University of Waterloo", "滑铁卢大学", "Waterloo, ON", "公立", "#1a1a1a", "#ffd54f"],
  ["ubc", "UBC", "University of British Columbia", "不列颠哥伦比亚大学", "Vancouver, BC", "公立", "#002145", W],
  ["mcgill", "MCGILL", "McGill University", "麦吉尔大学", "Montréal, QC", "公立", "#c8102e", W],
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
