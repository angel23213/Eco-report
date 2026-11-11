import mongoose from  'mongoose';

export const connectDB = async (): Promise<void> => {
    try{
        const conn = await mongoose.connect(process.env.MONGO_URI || '');
        console.log('MongoDB conectado:                     ');
    }catch (error){
        console.log('Error al conectar con MongoDB              ');
        process.exit(1);
    }
}