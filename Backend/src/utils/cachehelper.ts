import { redisClient } from "../config/redis";

const setCache = async(key:string,value:any,expiryInSecond:number=3600) =>{
    try{
        if(!redisClient.isOpen){
            console.warn('Redis not connected, skipping cache set');
        return;
        }
        await redisClient.setEx(key,expiryInSecond,JSON.stringify(value))
    }catch(err){
        console.log('Cache set error:', err)
    }
}

const getCache = async(key:string)=>{
    try{
         if(!redisClient.isOpen){
            console.warn('Redis not connected, skipping cache set');
        return;
        }

       const data = await redisClient.get(key)
        return data ? JSON.parse(data) : null;
    } catch (error) {
    console.error('Cache get error:', error);
    return null;
  }
}

const deleteCache = async(key:string)=>{
try{
    if(!redisClient.isOpen){
            console.warn('Redis not connected, skipping cache set');
        return;
        }
    await redisClient.del(key)    
} catch (error) {
    console.error('Cache delete error:', error);
  }
}

const clearAllCache = async (): Promise<void> => {
  try {
    if (!redisClient.isOpen) {
      console.warn('Redis not connected, skipping cache clear');
      return;
    }
    await redisClient.flushAll();
  } catch (error) {
    console.error('Cache clear error:', error);
  }
};

export {setCache,getCache,deleteCache,clearAllCache}