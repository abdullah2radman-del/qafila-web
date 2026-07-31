/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  images: {
    // اسمح بجلب صور من أي نطاق مؤقتًا (بيانات تجريبية عبر picsum.photos)؛
    // في الإنتاج استبدلها بنطاق التخزين السحابي الفعلي (R2/S3/CDN) فقط
    remotePatterns: [{ protocol: 'https', hostname: '**' }],
  },
};

module.exports = nextConfig;
