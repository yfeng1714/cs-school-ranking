/** 在画面出来之前运行：选过中文的人先等文字换好，免得英文闪一下。旧的 /zh 链接也在这里接住。 */
export const langScript = `try{
var u=new URL(location.href);
if(u.searchParams.get("lang")==="zh"){localStorage.setItem("lang","zh");u.searchParams.delete("lang");history.replaceState(null,"",u)}
if(localStorage.getItem("lang")==="zh")document.documentElement.dataset.wait="";
}catch(e){}`;
