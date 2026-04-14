# 🌐 DEPLOYMENT GUIDE

## Deploy CineVault to Production

---

## 🚀 Option 1: Railway (Recommended - Easiest)

**Railway** provides free PostgreSQL + Node.js hosting.

### Steps:

1. **Create Account:** https://railway.app
2. **New Project → Deploy from GitHub**
3. **Add PostgreSQL:**
   - Click "+ New"
   - Select "Database → PostgreSQL"
4. **Configure Variables:**
   ```
   DATABASE_URL=<auto-filled>
   PORT=5000
   JWT_SECRET=your-secret-here
   RAZORPAY_KEY_ID=your-key
   RAZORPAY_KEY_SECRET=your-secret
   EMAIL_USER=your@gmail.com
   EMAIL_PASS=your-app-password
   ```
5. **Deploy:** Railway auto-deploys on git push
6. **Init Database:**
   ```bash
   railway run psql $DATABASE_URL < schema.sql
   ```

**Your app will be live at:** `https://your-app.up.railway.app`

---

## 🎯 Option 2: Heroku

### Steps:

```bash
# Install Heroku CLI
npm install -g heroku

# Login
heroku login

# Create app
heroku create cinevault-app

# Add PostgreSQL
heroku addons:create heroku-postgresql:mini

# Set environment variables
heroku config:set JWT_SECRET=your-secret-here
heroku config:set RAZORPAY_KEY_ID=your-key
heroku config:set RAZORPAY_KEY_SECRET=your-secret
heroku config:set EMAIL_USER=your@gmail.com
heroku config:set EMAIL_PASS=your-app-password

# Deploy
git push heroku main

# Initialize database
heroku pg:psql < schema.sql
```

**Your app:** `https://cinevault-app.herokuapp.com`

---

## 🔵 Option 3: Render

1. **Create Account:** https://render.com
2. **New → Web Service**
3. **Connect GitHub repo**
4. **Settings:**
   - Build Command: `npm install`
   - Start Command: `npm start`
5. **Add PostgreSQL:**
   - Dashboard → New → PostgreSQL
   - Copy connection string
6. **Environment Variables:**
   ```
   DATABASE_URL=<from-render>
   PORT=5000
   JWT_SECRET=your-secret
   RAZORPAY_KEY_ID=your-key
   RAZORPAY_KEY_SECRET=your-secret
   ```

---

## 🟢 Option 4: Vercel + Neon DB

**Vercel** (frontend) + **Neon** (PostgreSQL)

### Steps:

1. **Create Neon DB:** https://neon.tech
   - Create project → Copy connection string
   - Run schema in Neon SQL editor

2. **Deploy to Vercel:** https://vercel.com
   ```bash
   npm install -g vercel
   vercel --prod
   ```

3. **Environment Variables in Vercel:**
   ```
   DATABASE_URL=<neon-connection-string>
   JWT_SECRET=your-secret
   RAZORPAY_KEY_ID=your-key
   ```

---

## 🐳 Option 5: Docker + Any VPS

### Dockerfile:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

### docker-compose.yml:

```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "5000:5000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/movie_bookings
      - JWT_SECRET=your-secret
    depends_on:
      - db
  
  db:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=movie_bookings
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

**Deploy:**

```bash
docker-compose up -d
```

---

## ⚙️ Production Checklist

### Security

- [ ] Change `JWT_SECRET` to strong random string
- [ ] Hash passwords with bcrypt
  ```bash
  npm install bcrypt
  ```
- [ ] Add rate limiting
  ```bash
  npm install express-rate-limit
  ```
- [ ] Enable HTTPS (use nginx/cloudflare)
- [ ] Validate Razorpay signatures
- [ ] Add CSRF protection

### Database

- [ ] Set up backups (daily automated)
- [ ] Add database indexes (already in schema.sql)
- [ ] Connection pooling configured
- [ ] Migration scripts for updates

### Monitoring

- [ ] Set up error logging (Sentry)
  ```bash
  npm install @sentry/node
  ```
- [ ] Add health checks
- [ ] Monitor database performance
- [ ] Set up uptime monitoring (UptimeRobot)

### Performance

- [ ] Enable gzip compression
  ```javascript
  app.use(compression());
  ```
- [ ] Add caching headers
- [ ] Optimize database queries
- [ ] CDN for static assets

### Email

- [ ] Use transactional email service (SendGrid, Mailgun)
- [ ] Set up SPF/DKIM records
- [ ] Email templates with proper styling

---

## 🔐 Environment Variables Reference

```bash
# Required
DATABASE_URL=postgresql://user:pass@host:5432/dbname
PORT=5000
JWT_SECRET=random-secret-string

# Optional (but recommended)
RAZORPAY_KEY_ID=rzp_live_xxxxx
RAZORPAY_KEY_SECRET=xxxxx
EMAIL_USER=your@gmail.com
EMAIL_PASS=app-password
NODE_ENV=production
```

---

## 📊 Cost Estimates

| Platform | Free Tier | Paid Tier |
|----------|-----------|-----------|
| Railway | $5/month credit | $5+ /month |
| Heroku | Limited | $7-25 /month |
| Render | 750 hours/month | $7+ /month |
| Vercel + Neon | Generous free tier | $20+ /month |
| DigitalOcean | - | $6+ /month |

**Recommendation:** Start with Railway or Render's free tier.

---

## 🧪 Pre-Deployment Testing

```bash
# Test production build locally
NODE_ENV=production npm start

# Test database connection
node -e "require('./db').query('SELECT NOW()', console.log)"

# Check all API endpoints
curl http://localhost:5000/api/health
curl http://localhost:5000/api/movies
```

---

## 📝 Post-Deployment

1. **Test all features:**
   - Register new user
   - Login
   - Browse movies
   - Book tickets
   - Receive email

2. **Monitor logs:**
   ```bash
   # Railway
   railway logs
   
   # Heroku
   heroku logs --tail
   ```

3. **Set up custom domain** (optional):
   - Purchase domain (Namecheap, GoDaddy)
   - Point DNS to your hosting platform
   - Enable SSL certificate

---

## 🆘 Troubleshooting

**Database Connection Issues:**
```bash
# Check connection string format
DATABASE_URL should be:
postgresql://user:password@host:port/database
```

**Email Not Working:**
- Use Gmail App Password (not regular password)
- Enable 2FA first
- Or switch to SendGrid/Mailgun

**Payment Integration:**
- Use Razorpay test mode first
- Verify webhook signatures
- Check API key permissions

---

## 📞 Support Resources

- **Railway Docs:** https://docs.railway.app
- **Heroku Docs:** https://devcenter.heroku.com
- **Render Docs:** https://render.com/docs
- **PostgreSQL Docs:** https://www.postgresql.org/docs

---

**Happy Deploying! 🚀**

Need help? Check the main README.md or create an issue.