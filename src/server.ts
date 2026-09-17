import { mongoUrl, port } from './libs/env';
import { initializeUploads } from './libs/upload-init';
import mongoose from 'mongoose';
import app from './app';

initializeUploads();

mongoose
    .connect(mongoUrl, {})
    .then(() => {
        console.log('MongoDB connected successfully');
        app.listen(port, '0.0.0.0', () => {
            console.log(`Server is running on port: ${port}`);
        });
    })
    .catch((err) => {
        console.error('Error on connecting to MongoDB', err);
        process.exit(1);
    });
