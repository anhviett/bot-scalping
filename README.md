# Shopping Bot - Automated Multi-Profile Purchase Tool

Bot tự động mua hàng với hỗ trợ multiple Chrome profiles, proxy, auto login, và checkout nhanh nhất.

## 🚀 Tính Năng

- **Multiple Chrome Profiles**: Quản lý nhiều tài khoản riêng biệt
- **Proxy Support**: Thêm proxy cho từng profile
- **Auto Login**: Tự động đăng nhập vào tài khoản
- **Quick Add to Cart**: Thêm sản phẩm vào giỏ hàng nhanh chóng
- **Auto Checkout**: Hoàn tất thanh toán tự động
- **Scheduled Tasks**: Lên lịch mua hàng vào thời gian cụ thể
- **REST API**: API đầy đủ để quản lý profiles và tasks

## 📋 Prerequisites

- Node.js 16+ 
- npm hoặc yarn
- Chrome/Chromium browser

## 🔧 Installation

```bash
npm install
```

## 🏃 Quick Start

### 1. Khởi động server

```bash
npm run start:dev
```

Server sẽ chạy tại: `http://localhost:3000`

### 2. Tạo một profile mới

```bash
curl -X POST http://localhost:3000/api/profiles \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Profile 1",
    "email": "user@example.com",
    "password": "your_password",
    "proxy": "http://proxy-ip:proxy-port",
    "proxyUsername": "proxy_user",
    "proxyPassword": "proxy_pass"
  }'
```

### 3. Lấy danh sách tất cả profiles

```bash
curl http://localhost:3000/api/profiles
```

### 4. Tạo một task mua hàng

```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "profileId": "YOUR_PROFILE_ID",
    "productUrl": "https://example.com/product",
    "checkoutUrl": "https://example.com/checkout",
    "selectors": {
      "emailSelector": "#email-input",
      "passwordSelector": "#password-input",
      "loginSubmitSelector": "#login-button",
      "addToCartSelector": "#add-to-cart",
      "checkoutSubmitSelector": "#submit-checkout"
    }
  }'
```

### 5. Chạy task ngay lập tức

```bash
curl -X POST http://localhost:3000/api/tasks/{taskId}/execute
```

### 6. Chạy task sau N milliseconds

```bash
curl -X POST http://localhost:3000/api/tasks/{taskId}/execute-at-time \
  -H "Content-Type: application/json" \
  -d '{"delay": 5000}'
```

## 📊 API Endpoints

### Profiles

- `GET /api/profiles` - Lấy tất cả profiles
- `GET /api/profiles/:id` - Lấy profile theo ID
- `POST /api/profiles` - Tạo profile mới
- `PUT /api/profiles/:id` - Cập nhật profile
- `DELETE /api/profiles/:id` - Xóa profile
- `PUT /api/profiles/:id/toggle` - Bật/Tắt profile

### Tasks

- `GET /api/tasks` - Lấy tất cả tasks
- `GET /api/tasks/:id` - Lấy task theo ID
- `POST /api/tasks` - Tạo task mới
- `POST /api/tasks/:id/execute` - Chạy task ngay
- `POST /api/tasks/:id/execute-at-time` - Chạy task sau delay
- `DELETE /api/tasks/:id` - Xóa task

## 🎯 Ví Dụ Sử Dụng

### Tạo 3 profiles

```bash
# Profile 1
curl -X POST http://localhost:3000/api/profiles \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Account1",
    "email": "account1@gmail.com",
    "password": "pass123"
  }'

# Profile 2
curl -X POST http://localhost:3000/api/profiles \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Account2",
    "email": "account2@gmail.com",
    "password": "pass456"
  }'

# Profile 3
curl -X POST http://localhost:3000/api/profiles \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Account3",
    "email": "account3@gmail.com",
    "password": "pass789"
  }'
```

### Tạo tasks cho từng profile

```bash
# Task cho profile 1
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "profileId": "0328e40d-1c6b-4866-bc87-49544c3c76c4",
    "productUrl": "https://shop.example.com/limited-product",
    "checkoutUrl": "https://shop.example.com/checkout",
    "selectors": {
      "emailSelector": "input[type=email]",
      "passwordSelector": "input[type=password]",
      "loginSubmitSelector": "button[type=submit]",
      "addToCartSelector": ".add-to-cart-btn",
      "checkoutSubmitSelector": ".place-order-btn"
    }
  }'
```

### Chạy tất cả tasks đồng thời

```bash
# Chạy ngay lập tức
curl -X POST http://localhost:3000/api/tasks/TASK_ID_1/execute
curl -X POST http://localhost:3000/api/tasks/TASK_ID_2/execute
curl -X POST http://localhost:3000/api/tasks/TASK_ID_3/execute
```

## 📁 Project Structure

```
src/
├── main.ts                 # Entry point
├── app.module.ts          # Main module
├── app.controller.ts      # Main controller
├── app.service.ts         # Main service
├── profile/
│   ├── profile.service.ts    # Profile management
│   └── profile.controller.ts # Profile API
├── browser/
│   └── browser.service.ts    # Browser automation with Puppeteer
├── scheduler/
│   ├── scheduler.service.ts  # Task scheduling
│   └── task.controller.ts    # Task API
└── data/
    └── profiles.json      # Stored profiles
```

## 🔐 Security Notes

- Mật khẩu được lưu dưới dạng plain text (nên encrypt trong production)
- Thêm authentication cho API endpoints
- Sử dụng environment variables cho sensitive data

## 🚨 Performance Tips

- Chrome headless mode nhanh hơn nhưng không thể thấy được UI
- Sử dụng `--disable-gpu` flag để tăng tốc độ
- Giảm `waitUntil` timeout nếu website tải nhanh
- Chạy multiple profiles song song để tối ưu hóa

## 📝 Customization

Để tích hợp với website cụ thể, cần cập nhật selectors CSS:

1. Mở DevTools (F12) trên website
2. Tìm CSS selectors cho các input fields
3. Cập nhật trong API request

## 📄 License

MIT
