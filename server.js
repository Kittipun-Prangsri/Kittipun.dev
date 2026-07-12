import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';

// Load env variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());

// Serve static assets from public folder
app.use(express.static(path.join(__dirname, 'public')));

// Supabase client initialization
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const adminUser = process.env.ADMIN_USERNAME || 'admin';
const adminPass = process.env.ADMIN_PASSWORD || 'password123';

const isSupabaseConfigured = 
  supabaseUrl && 
  supabaseUrl !== 'YOUR_SUPABASE_PROJECT_URL_HERE' && 
  supabaseAnonKey && 
  supabaseAnonKey !== 'YOUR_SUPABASE_ANON_KEY_HERE';

let supabase = null;
if (isSupabaseConfigured) {
  try {
    supabase = createClient(supabaseUrl, supabaseAnonKey);
    console.log('✅ Supabase client initialized successfully.');
  } catch (error) {
    console.error('❌ Failed to initialize Supabase client:', error.message);
  }
} else {
  console.log('⚠️ [Warning] Supabase URL/Key not configured. Running in local in-memory Demo Mode.');
}

// Simple session token for admin requests
const ADMIN_TOKEN = 'kittipun-dev-admin-secure-token-2026';

// Middleware to verify admin requests
const verifyAdminToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader === `Bearer ${ADMIN_TOKEN}`) {
    next();
  } else {
    res.status(401).json({ status: 'error', message: 'สิทธิ์การเข้าถึงไม่ถูกต้อง หรือเซสชันหมดอายุ' });
  }
};

// In-Memory Fallback Databases
let mockPortfolio = [
  {
    id: 1,
    title: "ระบบจัดการตารางจองคิวออนไลน์",
    category: "webapp",
    tags: "HTML, CSS, JavaScript, Supabase",
    shortDesc: "ระบบจองบริการและเวลาสำหรับธุรกิจขนาดกลาง เชื่อมต่อฐานข้อมูล Supabase แบบเรียลไทม์",
    desc: "ระบบบริหารจัดการตารางเวลาจองคิวอย่างง่าย ทำงานแบบเรียลไทม์ 100% เชื่อมต่อกับระบบแจ้งเตือนเมื่อลูกค้าส่งคำขอจองคิวใหม่ ป้องกันการจองซ้ำซ้อนในสล็อตเวลาเดียวกัน",
    demoLink: "#",
    created_at: new Date().toISOString()
  },
  {
    id: 2,
    title: "ระบบคลังสินค้าอัจฉริยะ (SaaS Inventory API)",
    category: "dashboard",
    tags: "Node.js, Express, Tailwind, Chart.js",
    shortDesc: "แดชบอร์ดจำลองวิเคราะห์แนวโน้มสินค้าใกล้หมดอายุและสรุปข้อมูลรายได้",
    desc: "สถาปัตยกรรมระดับองค์กรที่ออกแบบเพื่อเพิ่มความแม่นยำในการวิเคราะห์ ยอดขาย ประวัติสต็อก และพยากรณ์สินค้าคงคลังรอบเดือนถัดไปด้วย Node.js และ Express",
    demoLink: "#",
    created_at: new Date().toISOString()
  }
];

let mockProducts = [
  {
    id: 1,
    title: "Template จองคิวสปา/บริการคลินิกออนไลน์",
    price: 990,
    type: "template",
    shortDesc: "เทมเพลตหน้าบ้านแบบ Responsive สวยงาม คอนเน็กต์ Supabase ให้สำเร็จรูป",
    downloadLink: "https://github.com/octocat/Spoon-Knife/archive/refs/heads/main.zip",
    created_at: new Date().toISOString()
  },
  {
    id: 2,
    title: "สคริปต์ส่งสรุปรายรับ-รายจ่ายผ่าน Line",
    price: 350,
    type: "script",
    shortDesc: "พร้อมใช้งาน เพียงแค่วาง API token และกดตั้งเวลาให้สคริปต์ทำงานอัตโนมัติ",
    downloadLink: "https://github.com/octocat/Spoon-Knife/archive/refs/heads/main.zip",
    created_at: new Date().toISOString()
  }
];

let mockInquiries = [
  {
    id: 1,
    name: "สมเกียรติ ยอดเยี่ยม",
    email: "somkiat.y@example.com",
    subject: "สอบถามการจ้างทำระบบเช่ารถ",
    message: "อยากได้หน้าบ้านจองคิวรถเช่าโดยเก็บข้อมูลลงบนชีตเหมือนกัน มีระบบส่งรูปสลิปให้ตรวจสอบด้วยคิดราคาประมาณเท่าไหร่ครับ",
    created_at: new Date().toISOString()
  }
];

// -------------------------------------------------------------
// API Endpoints
// -------------------------------------------------------------

// Admin Authentication Route
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if (username === adminUser && password === adminPass) {
    return res.json({
      status: 'success',
      message: 'ยินดีต้อนรับเข้าสู่ระบบจัดการ',
      token: ADMIN_TOKEN
    });
  } else {
    return res.status(401).json({
      status: 'error',
      message: 'Username หรือ Password ไม่ถูกต้อง'
    });
  }
});

// GET Portfolio Items
app.get('/api/portfolio', async (req, res) => {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('portfolio_items')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return res.json(data);
    } catch (err) {
      console.error('Error fetching portfolio:', err.message);
      return res.status(500).json({ status: 'error', message: 'เกิดข้อผิดพลาดในการดึงข้อมูลจาก Supabase' });
    }
  } else {
    return res.json(mockPortfolio);
  }
});

// POST Portfolio Item (Create or Update)
app.post('/api/portfolio', verifyAdminToken, async (req, res) => {
  const item = req.body;
  if (isSupabaseConfigured) {
    try {
      let result;
      if (item.id) {
        // Update
        result = await supabase
          .from('portfolio_items')
          .update({
            title: item.title,
            category: item.category,
            tags: item.tags,
            short_desc: item.shortDesc,
            desc: item.desc,
            demo_link: item.demoLink
          })
          .eq('id', item.id)
          .select();
      } else {
        // Insert
        result = await supabase
          .from('portfolio_items')
          .insert([{
            title: item.title,
            category: item.category,
            tags: item.tags,
            short_desc: item.shortDesc,
            desc: item.desc,
            demo_link: item.demoLink || '#'
          }])
          .select();
      }
      
      if (result.error) throw result.error;
      return res.json({ status: 'success', data: result.data[0] });
    } catch (err) {
      console.error('Error saving portfolio:', err.message);
      return res.status(500).json({ status: 'error', message: 'เกิดข้อผิดพลาดในการบันทึกข้อมูลผลงาน' });
    }
  } else {
    if (item.id) {
      const idx = mockPortfolio.findIndex(i => i.id === parseInt(item.id));
      if (idx !== -1) {
        mockPortfolio[idx] = { ...mockPortfolio[idx], ...item };
      }
    } else {
      const newItem = {
        id: Date.now(),
        ...item,
        created_at: new Date().toISOString()
      };
      mockPortfolio.unshift(newItem);
    }
    return res.json({ status: 'success' });
  }
});

// GET Products
app.get('/api/products', async (req, res) => {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return res.json(data);
    } catch (err) {
      console.error('Error fetching products:', err.message);
      return res.status(500).json({ status: 'error', message: 'เกิดข้อผิดพลาดในการดึงข้อมูลสินค้า' });
    }
  } else {
    return res.json(mockProducts);
  }
});

// POST Product (Create or Update)
app.post('/api/products', verifyAdminToken, async (req, res) => {
  const prod = req.body;
  if (isSupabaseConfigured) {
    try {
      let result;
      if (prod.id) {
        result = await supabase
          .from('products')
          .update({
            title: prod.title,
            price: prod.price,
            type: prod.type,
            short_desc: prod.shortDesc,
            download_link: prod.downloadLink
          })
          .eq('id', prod.id)
          .select();
      } else {
        result = await supabase
          .from('products')
          .insert([{
            title: prod.title,
            price: prod.price,
            type: prod.type,
            short_desc: prod.shortDesc,
            download_link: prod.downloadLink
          }])
          .select();
      }

      if (result.error) throw result.error;
      return res.json({ status: 'success', data: result.data[0] });
    } catch (err) {
      console.error('Error saving product:', err.message);
      return res.status(500).json({ status: 'error', message: 'เกิดข้อผิดพลาดในการบันทึกข้อมูลสินค้า' });
    }
  } else {
    if (prod.id) {
      const idx = mockProducts.findIndex(p => p.id === parseInt(prod.id));
      if (idx !== -1) {
        mockProducts[idx] = { ...mockProducts[idx], ...prod };
      }
    } else {
      const newProduct = {
        id: Date.now(),
        ...prod,
        created_at: new Date().toISOString()
      };
      mockProducts.unshift(newProduct);
    }
    return res.json({ status: 'success' });
  }
});

// GET Contact Inquiries (Admin only)
app.get('/api/inquiries', verifyAdminToken, async (req, res) => {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('inquiries')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return res.json(data);
    } catch (err) {
      console.error('Error fetching inquiries:', err.message);
      return res.status(500).json({ status: 'error', message: 'เกิดข้อผิดพลาดในการดึงข้อมูลผู้ติดต่อ' });
    }
  } else {
    return res.json(mockInquiries);
  }
});

// POST Contact Inquiry (Public submission)
app.post('/api/inquiries', async (req, res) => {
  const inquiry = req.body;
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('inquiries')
        .insert([{
          name: inquiry.name,
          email: inquiry.email,
          subject: inquiry.subject,
          message: inquiry.message
        }])
        .select();

      if (error) throw error;
      return res.json({ status: 'success', data: data[0] });
    } catch (err) {
      console.error('Error saving inquiry:', err.message);
      return res.status(500).json({ status: 'error', message: 'เกิดข้อผิดพลาดในการส่งข้อความติดต่อ' });
    }
  } else {
    const newInquiry = {
      id: Date.now(),
      ...inquiry,
      created_at: new Date().toISOString()
    };
    mockInquiries.unshift(newInquiry);
    return res.json({ status: 'success' });
  }
});

// DELETE Inquiry (Admin only)
app.delete('/api/inquiries/:id', verifyAdminToken, async (req, res) => {
  const { id } = req.params;
  if (isSupabaseConfigured) {
    try {
      const { error } = await supabase
        .from('inquiries')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return res.json({ status: 'success', message: 'ลบข้อมูลสำเร็จ' });
    } catch (err) {
      console.error('Error deleting inquiry:', err.message);
      return res.status(500).json({ status: 'error', message: 'เกิดข้อผิดพลาดในการลบข้อมูลผู้ติดต่อ' });
    }
  } else {
    mockInquiries = mockInquiries.filter(i => i.id !== parseInt(id));
    return res.json({ status: 'success' });
  }
});

// Start listening
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});
