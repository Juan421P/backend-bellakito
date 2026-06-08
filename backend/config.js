import dotenv from 'dotenv';
dotenv.config();
export const config = {
    db: { uri: process.env.DB_URI },
    jwt: { secret: process.env.JWT_SECRET_KEY },
    nodemailer: {
        email: process.env.USER_EMAIL,
        password: process.env.USER_PASSWORD
    },
    cloudinary: {
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET
    }
}