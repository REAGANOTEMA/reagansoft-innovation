# REAGANSOFT INNOVATION - DEPLOYMENT QUICK START GUIDE

## 🚀 DEPLOY IN 10 MINUTES

This guide will get your Reagansoft Innovation website live and working perfectly.

---

## ⚡ QUICK DEPLOYMENT CHECKLIST

### ✅ Step 1: Upload Files (2 minutes)
Upload **ALL** files from `/c/xampp/htdocs/reagansoft-innovation` to your hosting root directory.

**Important**: Make sure to upload:
- All PHP files (index.php, services.php, about.php, contact.php, etc.)
- All folders (admin, api, assets, config, sql, etc.)
- All CSS files (assets/css/)
- All JavaScript files (assets/js/)
- All images (assets/images/)
- All icons (assets/icons/)

---

### ✅ Step 2: Generate PNG Icons (3 minutes)

Your logo needs to be converted to PNG with transparent background for favicon and PWA.

**Option A: Use Online Tool (Recommended)**
1. Go to: https://remove.bg
2. Upload: `assets/images/reagansoft-logo.jpg`
3. Download the transparent PNG
4. Save as: `assets/icons/reagansoft-logo-512x512.png`

**Option B: Use Local Software**
- Photoshop: Use Magic Wand or Background Eraser
- GIMP: Use Fuzzy Select Tool
- Paint.NET: Use Magic Wand

**Required Icon Sizes:**
```
16x16   - favicon-16x16.png
32x32   - favicon-32x32.png
48x48   - icon-48x48.png
180x180 - apple-touch-icon.png
192x192 - icon-192x192.png
512x512 - icon-512x512.png
```

**Quick Method:**
1. Create one 512x512 transparent PNG
2. Use an online icon generator like: https://realfavicongenerator.net
3. Upload your transparent logo
4. Download all sizes
5. Place in: `assets/icons/`

---

### ✅ Step 3: Update Logo References (2 minutes)

Replace `reagansoft-logo.jpg` with the transparent version:

**Find and Replace in all PHP files:**
```php
// FROM:
<img src="assets/images/reagansoft-logo.jpg" alt="Reagansoft Innovation">

// TO:
<img src="assets/icons/reagansoft-logo-512x512.png" alt="Reagansoft Innovation">
```

**Files to update:**
- `inc/navbar.php`
- `inc/footer.php`
- `index.php`
- `services.php`
- `about.php`
- `contact.php`
- `admin/includes/sidebar.php`

**Or simpler:** Just replace the original logo file:
```bash
# On your hosting, rename:
cp assets/icons/reagansoft-logo-512x512.png assets/images/reagansoft-logo.jpg
```

---

### ✅ Step 4: Update manifest.json (2 minutes)

Edit `manifest.json` and update the icons section:

```json
{
  "name": "Reagansoft Innovation",
  "short_name": "Reagansoft",
  "icons": [
    {
      "src": "assets/icons/favicon-16x16.png",
      "sizes": "16x16",
      "type": "image/png"
    },
    {
      "src": "assets/icons/favicon-32x32.png",
      "sizes": "32x32",
      "type": "image/png"
    },
    {
      "src": "assets/icons/icon-48x48.png",
      "sizes": "48x48",
      "type": "image/png"
    },
    {
      "src": "assets/icons/icon-192x192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "assets/icons/icon-512x512.png",
      "sizes": "512x512",
      "type": "image/png"
    },
    {
      "src": "assets/icons/apple-touch-icon.png",
      "sizes": "180x180",
      "type": "image/png"
    }
  ],
  "start_url": "/",
  "display": "standalone",
  "background_color": "#0a0a0a",
  "theme_color": "#00d4ff"
}
```

---

### ✅ Step 5: Enable HTTPS (5 minutes)

**CRITICAL**: Required for AI voice, microphone, and PWA to work.

**Option A: Let's Encrypt (Free, Recommended)**

For **cPanel Hosting**:
1. Log in to cPanel
2. Go to "SSL/TLS" section
3. Click "Let's Encrypt SSL"
4. Select your domain
5. Click "Install"
6. Force HTTPS: Go to "Domains" > "Redirects" > Redirect HTTP to HTTPS

For **Cloud/Other Hosting**:
1. SSH into your server
2. Install certbot:
   ```bash
   sudo apt update
   sudo apt install certbot
   sudo apt install python3-certbot-nginx  # or python3-certbot-apache
   ```
3. Run certbot:
   ```bash
   sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
   # or for Apache:
   sudo certbot --apache -d yourdomain.com -d www.yourdomain.com
   ```
4. Certbot will automatically configure HTTPS

**Option B: Use Your Hosting Provider's SSL**
Most hosting providers have 1-click SSL:
- Bluehost: SSL section in cPanel
- SiteGround: SSL manager
- HostGator: SSL certificates
- AWS: ACM (AWS Certificate Manager)

**Test HTTPS:**
After installation, visit: `https://yourdomain.com`
You should see a padlock icon in the browser address bar.

---

### ✅ Step 6: Configure Database (3 minutes)

Create a private `.env` file beside the `config/` directory (copy `.env.example`) and set:

```dotenv
RSI_DB_HOST=the-mysql-host-provided-by-your-host
RSI_DB_PORT=3306
RSI_DB_NAME=your_active_database_name
RSI_DB_USER=your_database_username
RSI_DB_PASS=your_database_password
RSI_DB_MIRROR=
```

Use the exact MySQL host supplied by your hosting provider; do not assume it is
`localhost`. Keep the `.env` file private and never put database credentials in
PHP source code.

---

### ✅ Step 7: Run Database Migration (1 minute)

Run the AI conversations table migration:

```bash
# SSH into your server:
cd /path/to/your/website

# Run the simple migration:
mysql -u reagansoft -p reagansoft_db < sql/migrations/2026-01-01-ai-conversations-simple.sql
```

**Or via PHPMyAdmin:**
1. Log in to PHPMyAdmin
2. Select your database
3. Click "Import" tab
4. Choose file: `sql/migrations/2026-01-01-ai-conversations-simple.sql`
5. Click "Go"

---

### ✅ Step 8: Test Everything (5 minutes)

Open your website in a browser: `https://yourdomain.com`

**Test this order:**

1. **Homepage**
   - [ ] Logo displays correctly (no background)
   - [ ] Hero section loads
   - [ ] Navigation works
   - [ ] Typography looks premium

2. **Services Page**
   - [ ] Open: `https://yourdomain.com/services.php`
   - [ ] All 11 services displayed
   - [ ] All images are service-related (no client logos)
   - [ ] Pricing displayed correctly
   - [ ] Payment information visible
   - [ ] Call-to-action buttons work

3. **AI Assistant**
   - [ ] Floating launcher button appears
   - [ ] Click to open chat panel
   - [ ] Robot 3D model loads (may take a few seconds)
   - [ ] Type a message and get response
   - [ ] Try voice: Click microphone, speak, see transcription
   - [ ] Try voice response: Enable voice, robot speaks back
   - **Note**: Voice requires HTTPS!

4. **Mobile**
   - [ ] Open on phone or use Chrome DevTools mobile view
   - [ ] Hamburger menu works
   - [ ] All pages scroll properly
   - [ ] No horizontal scrolling
   - [ ] Touch-friendly buttons
   - [ ] PWA install prompt may appear

5. **Other Pages**
   - [ ] About page: `https://yourdomain.com/about.php`
   - [ ] Contact page: `https://yourdomain.com/contact.php`
   - [ ] Login: `https://yourdomain.com/login.php`
   - [ ] Admin: `https://yourdomain.com/admin/`

6. **Forms**
   - [ ] Contact form submits
   - [ ] Service enquiry forms work
   - [ ] Login works with existing credentials

---

## 🔧 TROUBLESHOOTING

### Problem: White screen or 500 error
**Solution:**
1. Check database credentials in config file
2. Check file permissions (755 for folders, 644 for files)
3. Enable error reporting:
   ```php
   error_reporting(E_ALL);
   ini_set('display_errors', 1);
   ```

### Problem: Logo has white background
**Solution:**
You need to make the logo transparent. Use any background removal tool.

### Problem: AI voice doesn't work
**Solution:**
1. Must have HTTPS (not HTTP)
2. Browser must support Web Speech API (Chrome, Edge, Firefox on desktop)
3. Microphone permissions must be granted
4. Check browser console for errors (F12 > Console)

### Problem: 3D robot doesn't appear
**Solution:**
1. Wait 5-10 seconds for Three.js to load
2. Check browser console for WebGL errors
3. Ensure you're using a modern browser

### Problem: Services page images look wrong
**Solution:**
Make sure you're using the latest `services.php` file. It should NOT have:
- iganga-nursing-school-logo.png
- paradise-logo.png
- salem-dominion-logo.png

It should have:
- custom-business-system.png
- business-website.jpg
- web-and-mobile-app-development.webp
- etc.

### Problem: PWA doesn't install
**Solution:**
1. Must have HTTPS
2. Must have all icon files in place
3. Visit the site at least twice
4. Look for "Add to Home Screen" prompt
5. Or manually: Chrome menu > "Install App"

---

## 📋 VERIFICATION CHECKLIST

After deployment, verify each item:

### Core Functionality
- [ ] Website loads without errors
- [ ] Database connection works
- [ ] All pages accessible
- [ ] Navigation works
- [ ] Forms submit correctly
- [ ] Login/Registration works
- [ ] Admin dashboard accessible

### Design & Branding
- [ ] Logo displays correctly (transparent)
- [ ] Company name NOT repeated beside logo
- [ ] Motto displayed
- [ ] Jinja, Uganda mentioned
- [ ] Premium typography (Sora, Inter, IBM Plex Mono)
- [ ] Consistent colors
- [ ] Professional spacing

### Services Page
- [ ] All 11 services present
- [ ] All images are service-related
- [ ] No client logos
- [ ] Pricing displayed correctly
- [ ] 75% deposit mentioned
- [ ] Payment methods shown
- [ ] Call-to-action buttons work

### AI Assistant
- [ ] Floating launcher appears
- [ ] Chat panel opens
- [ ] Robot 3D model loads
- [ ] Text responses work
- [ ] Voice recognition works (HTTPS only)
- [ ] Voice synthesis works (HTTPS only)

### Mobile
- [ ] Responsive design works
- [ ] Mobile menu works
- [ ] Touch-friendly controls
- [ ] No horizontal scrolling
- [ ] PWA installable (HTTPS only)

### Performance
- [ ] Fast page loads
- [ ] Images load properly
- [ ] Animations smooth
- [ ] No console errors

---

## 🎉 CONGRATULATIONS!

Your Reagansoft Innovation website is now live and ready to impress clients worldwide!

### What You've Achieved:
✅ Premium international software company website
✅ Sophisticated AI assistant with voice capabilities
✅ Complete services catalog with transparent pricing
✅ Exceptional mobile application experience
✅ Professional 3D graphics and animations
✅ All existing functionality preserved and enhanced

### Next Steps:
1. **Market your website**: Share on social media, email campaigns
2. **Monitor analytics**: Track visitors, popular pages, conversions
3. **Update content**: Add new projects, testimonials, blog posts
4. **SEO optimization**: Improve search engine rankings

---

## 📞 NEED HELP?

If you encounter any issues, check these files for detailed information:
- `PROJECT_STATUS.md` - Complete project status
- `IMPLEMENTATION_REPORT.md` - Detailed implementation notes
- `FIXES_APPLIED.md` - All fixes and corrections
- `CHANGES_COMPLETED.md` - Summary of changes

Or refer to the README.md for general project information.

---

## 🏆 FINAL CHECK

Before announcing your new website, do one final check:

1. Visit: `https://yourdomain.com`
2. Test on: Phone, Tablet, Laptop, Desktop
3. Test: All links, forms, AI, navigation
4. Check: No errors in browser console (F12)

**When everything works perfectly, you're ready to launch!**

---

*This deployment guide assumes you have basic web hosting knowledge. If you need more detailed help with any step, refer to the documentation files or contact your hosting provider.*


## Production database connection (December 2026)

The source archive's original private environment file identified the MySQL
host as `localhost`, with primary user `reagansoft_system` and mirror user
`reagansoft_website`. The production package preserves those identifiers and
uses `reagansoft_system` as the primary application database and
`reagansoft_website` as the mirror. Copy `.env.hosting.example` to `.env` and
enter the existing database passwords privately. The archive intentionally
contains no plaintext passwords. Confirm the host/user identifiers against
your hosting control panel before deploying. Run `php tools/db-check.php`
from the hosting account's CLI to verify connectivity and schema.
