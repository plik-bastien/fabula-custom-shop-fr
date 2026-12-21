// Derive the application mount from its module entry, including FTP subfolders.
const entry=document.querySelector('script[type="module"][src]');
export const BASE=new URL('../',entry?.src||import.meta.url).pathname;
export const asset=path=>BASE+path.replace(/^\//,'');
