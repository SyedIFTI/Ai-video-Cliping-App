// export const validateUrl =  (urlString:string):boolean=>{
//         const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+$/i;
//         const twitchRegex = /^(https?:\/\/)?(www\.)?twitch\.tv\/.+$/i;
//         const kickRegex = /^(https?:\/\/)?(www\.)?kick\.com\/.+$/i;
//         return youtubeRegex.test(urlString)
//         }
import *  as z from 'zod' 
    const validateUrlSchema = z.object({
        url:z.string().min(3).regex(/^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+$/i)
    })
    export const validateUrlfunction = async(url:string)=>{
        console.log(url)
     const result  =  await validateUrlSchema.safeParseAsync({url:url})
     console.log(result)
     if(!result.success){
         const error  = z.treeifyError(result.error)
         console.log(error)
         throw error
     }
     console.log("Confired"+result.data.url)
     const finalUrl =  result.data?.url
     return finalUrl
    }

