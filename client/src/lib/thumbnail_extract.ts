 function GetYoutubeVideoUrlId(url:any){
   const patterns = [
    /(?:youtube\.com\/watch\?v=)([^&\s]+)/,
    /(?:youtu\.be\/)([^?\s]+)/,
    /(?:youtube\.com\/embed\/)([^?\s]+)/,
    /(?:youtube\.com\/shorts\/)([^?\s]+)/,
  ];
 for (const pattern of patterns){
  const match = url.match(pattern)
  if (match )return match[1]
  return null
 }
 }
export function getYouTubeThumbnail(url:any, quality = "hqdefault") {
  const videoId = GetYoutubeVideoUrlId(url);
  if (!videoId) return null;
  return `https://img.youtube.com/vi/${videoId}/${quality}.jpg`;
}