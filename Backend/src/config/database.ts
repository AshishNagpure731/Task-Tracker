import mongoose, { mongo } from "mongoose";

const connectDB = async ()=>{
    try{
       const mongodbURI = process.env.MONGODB_URI || "mongodb+srv://ashishnagpure730_db_user:W0NP0phq7DLr3JPk@cluster0.jesfxsd.mongodb.net/"

       await mongoose.connect(mongodbURI)

       console.log("Connected to MongoDB successfully")
    }catch(e){
        console.log("MongoDB Connection error :", e)
        process.exit(1)
    }
}

mongoose.connection.on("Connected",()=>{
    console.log('Mongoose connected to MongoDB')
})

mongoose.connection.on("error",(err)=>{
    console.log('Mongoose connection error:', err)
})

mongoose.connection.on('disconnected', () => {
  console.log('Mongoose disconnected from MongoDB');
});

process.on('SIGINT',async()=>{
    await mongoose.connection.close();
    console.log('MongoDB connection closed due to app termination')
    process.exit(0);
})

export default connectDB;
