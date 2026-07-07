export declare const appConfig: (() => {
    port: number;
    nodeEnv: string;
}) & import("@nestjs/config").ConfigFactoryKeyHost<{
    port: number;
    nodeEnv: string;
}>;
export declare const databaseConfig: (() => {
    uri: string | undefined;
}) & import("@nestjs/config").ConfigFactoryKeyHost<{
    uri: string | undefined;
}>;
export declare const redisConfig: (() => {
    host: string;
    port: number;
}) & import("@nestjs/config").ConfigFactoryKeyHost<{
    host: string;
    port: number;
}>;
export declare const jwtConfig: (() => {
    secret: string;
    refreshSecret: string;
    expiresIn: string;
    refreshExpiresIn: string;
}) & import("@nestjs/config").ConfigFactoryKeyHost<{
    secret: string;
    refreshSecret: string;
    expiresIn: string;
    refreshExpiresIn: string;
}>;
export declare const storageConfig: (() => {
    accessKey: string | undefined;
    secretKey: string | undefined;
    bucket: string | undefined;
    endpoint: string | undefined;
}) & import("@nestjs/config").ConfigFactoryKeyHost<{
    accessKey: string | undefined;
    secretKey: string | undefined;
    bucket: string | undefined;
    endpoint: string | undefined;
}>;
export declare const aiConfig: (() => {
    openaiApiKey: string | undefined;
    geminiApiKey: string | undefined;
    fluxEndpoint: string | undefined;
}) & import("@nestjs/config").ConfigFactoryKeyHost<{
    openaiApiKey: string | undefined;
    geminiApiKey: string | undefined;
    fluxEndpoint: string | undefined;
}>;
//# sourceMappingURL=index.d.ts.map