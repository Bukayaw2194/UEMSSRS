package com.bahirw.uemssrs.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.ConstructorBinding;

import java.util.List;

@ConfigurationProperties(prefix = "app")
public class AppProperties {

    private final Jwt jwt;
    private final Upload upload;
    private final Cors cors;

    public AppProperties(Jwt jwt, Upload upload, Cors cors) {
        this.jwt    = jwt    != null ? jwt    : new Jwt();
        this.upload = upload != null ? upload : new Upload();
        this.cors   = cors   != null ? cors   : new Cors();
    }

    public Jwt getJwt()       { return jwt; }
    public Upload getUpload() { return upload; }
    public Cors getCors()     { return cors; }

    public static class Jwt {
        private String secret = "CHANGE_ME_IN_PRODUCTION_USE_AT_LEAST_64_CHARS_SECRET_KEY_HERE";
        private long expirationMs = 3_600_000L;

        public Jwt() {}
        public Jwt(String secret, long expirationMs) {
            this.secret = secret;
            this.expirationMs = expirationMs;
        }
        public String getSecret()           { return secret; }
        public void setSecret(String s)     { this.secret = s; }
        public long getExpirationMs()       { return expirationMs; }
        public void setExpirationMs(long e) { this.expirationMs = e; }
    }

    public static class Upload {
        private String dir = "./uploads";
        private List<String> allowedTypes = List.of(
            "image/jpeg", "image/png", "image/gif",
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "text/plain",
            "video/mp4"
        );
        private long maxSizeBytes = 10_485_760L;

        public Upload() {}
        public String getDir()                       { return dir; }
        public void setDir(String d)                 { this.dir = d; }
        public List<String> getAllowedTypes()         { return allowedTypes; }
        public void setAllowedTypes(List<String> t)  { this.allowedTypes = t; }
        public long getMaxSizeBytes()                { return maxSizeBytes; }
        public void setMaxSizeBytes(long s)          { this.maxSizeBytes = s; }
    }

    public static class Cors {
        private List<String> allowedOrigins = List.of("http://localhost:3000", "http://localhost:5173");

        public Cors() {}
        public List<String> getAllowedOrigins()           { return allowedOrigins; }
        public void setAllowedOrigins(List<String> o)    { this.allowedOrigins = o; }
    }
}
