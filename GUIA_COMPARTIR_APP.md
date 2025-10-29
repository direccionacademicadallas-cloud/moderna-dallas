# 📱 Guía para Compartir MODERNA DALLAS App

## 🏠 Opción 1: Acceso Local en Red WiFi (Recomendado para pruebas)

### Configuración Automática
```bash
node scripts/setup-network-access.js
npm run dev
```

### Configuración Manual
1. **Obtener tu IP local**:
   - Windows: `ipconfig` (busca "IPv4 Address")
   - Ejemplo: `192.168.1.100`

2. **Configurar Frontend** (`frontend/vite.config.ts`):
```typescript
export default defineConfig({
  server: {
    host: true, // Permite acceso desde otros dispositivos
    port: 3000,
  },
  // ... resto de configuración
})
```

3. **Configurar Backend** (`backend/.env`):
```env
HOST=0.0.0.0
FRONTEND_URL=http://TU_IP_LOCAL:3000
```

4. **Ejecutar la app**:
```bash
npm run dev
```

5. **Acceder desde otros dispositivos**:
   - Frontend: `http://TU_IP_LOCAL:3000`
   - Ejemplo: `http://192.168.1.100:3000`

### ✅ Ventajas
- Configuración rápida (5 minutos)
- Sin costos
- Ideal para pruebas y demos

### ❌ Limitaciones
- Solo funciona en la misma red WiFi
- No accesible desde internet
- Se apaga cuando cierras la laptop

---

## 🌐 Opción 2: Deployment en la Nube (Acceso Global)

### A. Vercel (Recomendado - Gratis)

1. **Preparar para Vercel**:
```bash
npm install -g vercel
```

2. **Configurar build**:
```bash
# Crear vercel.json
cat > vercel.json << EOF
{
  "version": 2,
  "builds": [
    {
      "src": "backend/src/index.ts",
      "use": "@vercel/node"
    },
    {
      "src": "frontend/package.json",
      "use": "@vercel/static-build",
      "config": {
        "distDir": "dist"
      }
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "/backend/src/index.ts"
    },
    {
      "src": "/(.*)",
      "dest": "/frontend/dist/index.html"
    }
  ]
}
EOF
```

3. **Deploy**:
```bash
vercel --prod
```

### B. Railway (Fácil con Base de Datos)

1. **Instalar Railway CLI**:
```bash
npm install -g @railway/cli
```

2. **Login y deploy**:
```bash
railway login
railway init
railway up
```

### C. Render (Gratis con PostgreSQL)

1. Conectar tu repositorio GitHub
2. Configurar como "Web Service"
3. Agregar PostgreSQL gratuito
4. Deploy automático

---

## 🐳 Opción 3: Docker + VPS

### Configuración Completa
```bash
# 1. Build para producción
npm run build:production

# 2. Crear imagen Docker
docker build -t moderna-dallas .

# 3. Deploy con Docker Compose
docker-compose -f docker-compose.prod.yml up -d
```

### Proveedores VPS Recomendados
- **DigitalOcean**: $5/mes
- **Linode**: $5/mes  
- **Vultr**: $3.50/mes
- **AWS Lightsail**: $3.50/mes

---

## 📲 Opción 4: Túnel Local (Desarrollo/Demo)

### Usando ngrok (Gratis)
```bash
# Instalar ngrok
npm install -g ngrok

# Ejecutar tu app localmente
npm run dev

# En otra terminal, crear túnel
ngrok http 3000
```

Te dará una URL como: `https://abc123.ngrok.io`

### Usando Cloudflare Tunnel (Gratis)
```bash
# Instalar cloudflared
# Seguir instrucciones en cloudflare.com/products/tunnel/

# Crear túnel
cloudflared tunnel --url http://localhost:3000
```

---

## 🚀 Recomendaciones por Caso de Uso

### 🧪 **Para Pruebas/Demo (Mismo WiFi)**
```bash
node scripts/setup-network-access.js
npm run dev
```
**Tiempo**: 2 minutos | **Costo**: Gratis

### 🌍 **Para Acceso Global (Producción)**
1. **Vercel** (más fácil)
2. **Railway** (con base de datos)
3. **Render** (opción intermedia)

### 💼 **Para Empresa/Negocio**
- VPS con Docker
- Dominio propio
- SSL certificado
- Backups automáticos

---

## 🔧 Solución de Problemas

### No puedo acceder desde otro dispositivo
1. Verificar que ambos estén en la misma WiFi
2. Desactivar firewall temporalmente
3. Usar IP correcta (no 127.0.0.1)

### Error de CORS
Agregar en `backend/src/index.ts`:
```typescript
app.use(cors({
  origin: ['http://localhost:3000', 'http://TU_IP:3000'],
  credentials: true
}));
```

### Base de datos no conecta
- Para local: usar SQLite
- Para producción: configurar PostgreSQL en la nube

---

## 📞 Próximos Pasos

1. **¿Qué opción prefieres?**
   - Local (mismo WiFi)
   - Global (internet)
   
2. **¿Para qué la usarás?**
   - Pruebas/demo
   - Producción real
   
3. **¿Tienes presupuesto?**
   - Gratis: Vercel, Railway, Render
   - Pago: VPS ($3-5/mes)

¡Dime qué opción te interesa más y te ayudo a configurarla! 🚀