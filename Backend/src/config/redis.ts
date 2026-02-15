import { createClient } from "redis";

const redisClient = createClient({
    socket:{
        host:process.env.REDIS_HOST,
        port:parseInt(process.env.REDIS_PORT || '6379')
    }
})

redisClient.on('error',(err)=>{

    console.log("RedisClient error", err)
})

redisClient.on('connect',()=>{

    console.log("RedisClient connecting...")
})

redisClient.on('ready', () => {
  console.log('Redis Client is ready');
});

const connectRedis = async() =>{
try{
    await redisClient.connect()
    console.log('Redis Connected Successfully')
}catch (error) {
    console.error('Redis Connection Error:', error);
    // Don't exit process - app can run without Redis
    console.warn('Running without cache functionality');
  }
}

export { redisClient, connectRedis };

