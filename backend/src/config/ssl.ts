import fs from 'fs';
import path from 'path';
import https from 'https';

export interface SSLConfig {
  enabled: boolean;
  certPath?: string;
  keyPath?: string;
  port: number;
}

export class SSLManager {
  private config: SSLConfig;

  constructor(config: SSLConfig) {
    this.config = config;
  }

  /**
   * Get SSL options for HTTPS server
   */
  getSSLOptions(): https.ServerOptions | null {
    if (!this.config.enabled || !this.config.certPath || !this.config.keyPath) {
      return null;
    }

    try {
      const cert = fs.readFileSync(this.config.certPath, 'utf8');
      const key = fs.readFileSync(this.config.keyPath, 'utf8');

      return {
        cert,
        key,
        // Additional security options
        secureProtocol: 'TLSv1_2_method',
        ciphers: [
          'ECDHE-RSA-AES128-GCM-SHA256',
          'ECDHE-RSA-AES256-GCM-SHA384',
          'ECDHE-RSA-AES128-SHA256',
          'ECDHE-RSA-AES256-SHA384'
        ].join(':'),
        honorCipherOrder: true
      };
    } catch (error) {
      console.error('Error loading SSL certificates:', error);
      throw new Error('Failed to load SSL certificates');
    }
  }

  /**
   * Validate SSL certificate files exist and are readable
   */
  validateCertificates(): boolean {
    if (!this.config.enabled) {
      return true;
    }

    if (!this.config.certPath || !this.config.keyPath) {
      console.error('SSL enabled but certificate paths not provided');
      return false;
    }

    try {
      fs.accessSync(this.config.certPath, fs.constants.R_OK);
      fs.accessSync(this.config.keyPath, fs.constants.R_OK);
      return true;
    } catch (error) {
      console.error('SSL certificate files not accessible:', error);
      return false;
    }
  }

  /**
   * Get SSL configuration from environment variables
   */
  static fromEnvironment(): SSLConfig {
    return {
      enabled: process.env.NODE_ENV === 'production' && !!process.env.SSL_CERT_PATH,
      certPath: process.env.SSL_CERT_PATH,
      keyPath: process.env.SSL_KEY_PATH,
      port: parseInt(process.env.HTTPS_PORT || '443', 10)
    };
  }
}

/**
 * Middleware to redirect HTTP to HTTPS in production
 */
export const httpsRedirectMiddleware = (req: any, res: any, next: any) => {
  if (process.env.NODE_ENV === 'production' && !req.secure && req.get('x-forwarded-proto') !== 'https') {
    return res.redirect(301, `https://${req.get('host')}${req.url}`);
  }
  next();
};

/**
 * Security headers middleware for HTTPS
 */
export const securityHeadersMiddleware = (req: any, res: any, next: any) => {
  // Strict Transport Security
  if (req.secure || req.get('x-forwarded-proto') === 'https') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }

  // Content Security Policy
  res.setHeader('Content-Security-Policy', 
    "default-src 'self'; " +
    "script-src 'self' 'unsafe-inline' https://accounts.google.com; " +
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
    "font-src 'self' https://fonts.gstatic.com; " +
    "img-src 'self' data: https:; " +
    "connect-src 'self' https://accounts.google.com;"
  );

  // Other security headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  next();
};