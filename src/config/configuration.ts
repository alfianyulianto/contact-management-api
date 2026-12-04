export default () => ({
    app: {
        name: process.env.APP_NAME,
        port: process.env.APP_PORT,
    },
    database: {
        user: process.env.DATABASE_USER,
        password: process.env.DATABASE_PASSWORD,
        name: process.env.DATABASE_NAME,
        host: process.env.DATABASE_HOST,
        port: process.env.DATABASE_PORT,
    },
    jwt: {
        secret: process.env.JWT_SECRET,
    },
})
