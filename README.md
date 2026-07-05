# Báo Cáo Phát Triển Hệ Thống Đặt Vé Xem Phim Trực Tuyến (Ticket Booking)

Hệ thống đặt vé xem phim trực tuyến là một nền tảng Web hiện đại, toàn diện được xây dựng trên mô hình Full-stack nhằm tối ưu hóa trải nghiệm đặt vé của khách hàng và nâng cao hiệu quả quản lý rạp chiếu phim của quản trị viên.

---

## 🛠️ Công Nghệ Sử Dụng (Tech Stack)

Hệ thống được thiết kế theo kiến trúc chia lớp rõ ràng, đảm bảo tính mở rộng, bảo mật và hiệu suất cao:

*   **Frontend**: React (v18+), Vite, TailwindCSS, Redux Toolkit, React Router DOM.
*   **Backend**: Node.js, Express.js (v5.1).
*   **Cơ sở dữ liệu**: MongoDB & Mongoose ORM.
*   **Xác thực người dùng**: Clerk Auth (Quản lý tài khoản, đồng bộ hóa thông tin qua Inngest Webhooks).
*   **Thanh toán trực tuyến**: Stripe API (Tích hợp Stripe Checkout và Stripe Webhooks xử lý thanh toán thời gian thực).
*   **Xử lý tác vụ nền**: Inngest (Đồng bộ hóa sự kiện giữa Clerk và Cơ sở dữ liệu).
*   **Nguồn dữ liệu phim**: TMDB API (The Movie Database).

---

## 📐 Kiến Trúc Hệ Thống (System Architecture)

```mermaid
graph TD
    subgraph Client Layer [Frontend Client]
        React[React + Vite] --> Redux[Redux Toolkit State]
        React --> Tailwind[TailwindCSS UI]
    end

    subgraph API Gateway / Routing [Backend Server]
        Express[Express.js App] --> ClerkMW[Clerk Authentication Middleware]
        ClerkMW --> Routes[Express Routes & Controllers]
    end

    subgraph External Services [Dịch vụ bên ngoài]
        Clerk[Clerk Auth Platform]
        Stripe[Stripe Payment Gateway]
        TMDB[TMDB Movie API]
    end

    subgraph Data & Queue Layer [Cơ sở dữ liệu & Tác vụ nền]
        Mongo[(MongoDB Database)]
        Inngest[Inngest Event Queue]
    end

    React -- HTTPS / REST API --> Express
    Express -- Sync Users via Webhooks --> Inngest
    Inngest -- Database Operations --> Mongo
    Express -- Query/Save Data --> Mongo
    Express -- Fetch Movie Data --> TMDB
    Express -- Initiate Checkout --> Stripe
    Stripe -- Payment Events Webhook --> Express
    Clerk -- Webhooks --> Inngest
```

---

## 🗄️ Thiết Kế Cơ Sở Dữ Liệu (Database Schemas)

Hệ thống sử dụng MongoDB để quản lý dữ liệu. Dưới đây là cấu trúc các thực thể dữ liệu chính:

### 1. User (Người dùng)
Dữ liệu người dùng được đồng bộ tự động từ Clerk thông qua Inngest Webhooks.
```javascript
{
  _id: String,          // Trùng khớp với Clerk User ID (ví dụ: user_...)
  email: String,        // Email người dùng (unique)
  fullName: String,     // Họ và tên
  profileImage: String, // Ảnh đại diện
  role: String,         // Phân quyền: "user" hoặc "admin" (mặc định "user")
  createdAt: Date,
  updatedAt: Date
}
```

### 2. Movie (Phim)
Lưu trữ thông tin phim lấy từ TMDB API kết hợp các dữ liệu tùy chỉnh của hệ thống.
```javascript
{
  _id: String,          // ID phim (Sử dụng TMDB Movie ID làm ID duy nhất)
  title: String,        // Tiêu đề phim
  overview: String,     // Tóm tắt nội dung
  poster_path: String,  // Đường dẫn ảnh poster
  backdrop_path: String,// Đường dẫn ảnh nền
  release_date: String, // Ngày phát hành
  origin_language: String,
  tagline: String,      // Khẩu hiệu phim
  genres: Array,        // Thể loại phim (dưới dạng danh sách object ID & Name)
  casts: Array,         // Dàn diễn viên (dưới dạng danh sách diễn viên & nhân vật)
  vote_average: Number, // Điểm đánh giá trung bình
  vote_count: Number,   // Số lượt đánh giá
  runtime: Number,      // Thời lượng phim (phút)
  trailer: String,      // ID video Youtube Trailer
  createdAt: Date
}
```

### 3. Show (Suất chiếu)
Quản lý các suất chiếu của từng bộ phim theo khung giờ và định dạng chiếu.
```javascript
{
  _id: ObjectId,
  movieId: String,      // Liên kết tới Movie (_id)
  showTime: Date,       // Thời gian chiếu
  format: String,       // Định dạng chiếu: "2D", "3D", "IMAX" (mặc định "2D")
  price: Number,        // Giá vé cơ bản cho suất chiếu này
  totalSeats: Number,   // Tổng số ghế ngồi trong phòng chiếu
  availableSeats: Number, // Số lượng ghế trống hiện tại
  bookedSeats: Array,   // Danh sách các ghế đã được đặt (ví dụ: ["A1", "A2"])
  createdAt: Date
}
```

### 4. Booking (Đặt vé)
Lưu trữ thông tin đặt vé, trạng thái thanh toán từ cổng thanh toán Stripe.
```javascript
{
  _id: ObjectId,
  user: String,         // Liên kết tới User (_id từ Clerk)
  userEmail: String,    // Email người đặt vé để đối chiếu nhanh
  show: ObjectId,       // Liên kết tới Show (_id)
  seatNumbers: Array,   // Danh sách ghế đặt (ví dụ: ["A1", "A2"])
  totalAmount: Number,  // Tổng số tiền thanh toán
  paymentStatus: String,// Trạng thái thanh toán: "pending", "completed", "failed" (mặc định "pending")
  paymentLink: String,  // Đường dẫn cổng thanh toán Stripe Checkout Session
  createdAt: Date
}
```

---

## 🌟 Tính Năng Hệ Thống (Key Features)

### 👤 Cho Khách Hàng (User Features)
*   **Trang chủ sinh động**: Hiển thị danh sách các phim đang chiếu nổi bật, tích hợp thanh tìm kiếm và bộ lọc theo thể loại.
*   **Chi tiết phim trực quan**: Xem tóm tắt nội dung, thông tin dàn diễn viên, điểm đánh giá và xem trực tiếp trailer YouTube được nhúng.
*   **Đặt ghế thời gian thực**: Bản đồ ghế ngồi tương tác cho phép chọn chỗ ngồi trực quan, tự động chặn các ghế đã được người khác đặt trước.
*   **Thanh toán Stripe an toàn**: Tự động tạo hóa đơn và điều hướng tới cổng thanh toán Stripe an toàn, xử lý cập nhật trạng thái đặt vé thông qua Webhooks sau khi thanh toán thành công.
*   **Quản lý lịch sử đặt vé**: Người dùng xem lại chi tiết các vé đã mua, trạng thái thanh toán và thông tin phòng chiếu trực tiếp trên trang cá nhân.
*   **Đồng bộ tài khoản Clerk**: Xác thực cực kỳ an toàn, hỗ trợ đăng nhập qua mạng xã hội (Google, v.v.), tự động đồng bộ ảnh đại diện và thông tin tài khoản về DB.

### 🔑 Cho Quản Trị Viên (Admin Features)
*   **Quản lý suất chiếu**: Tạo mới, chỉnh sửa thời gian chiếu, thay đổi giá vé hoặc định dạng chiếu (2D/3D/IMAX) cho bất kỳ bộ phim nào.
*   **Thống kê doanh thu**: Xem tổng số lượng vé đã bán, tổng doanh thu thực tế và tỷ lệ lấp đầy ghế ngồi của từng suất chiếu.
*   **Quản lý cơ sở dữ liệu phim**: Tự động tải thông tin phim từ TMDB về hệ thống chỉ với ID phim đơn giản.

---

## 📸 Giao Diện Ứng Dụng (Screenshots)

### Trang chủ (Homepage)
![Giao diện trang chủ](docs/homepage.png)

### Trang chi tiết phim (Movie Details)
![Giao diện trang chi tiết phim](docs/moviedetails.png)

---

## 🛡️ Biện Pháp Bảo Mật & Tối Ưu

*   **Xác thực phân tầng**: Sử dụng Clerk SDK để bảo mật luồng đăng nhập phía Frontend và xác thực mã thông báo (token verification) phía Backend bằng Middleware.
*   **Xác thực thanh toán bằng Webhook**: Sử dụng chữ ký số bảo mật của Stripe (`stripe-signature`) để xác minh độ tin cậy của các cuộc gọi Webhook từ Stripe gửi đến Backend trước khi chuyển trạng thái vé sang `completed`.
*   **Tối ưu hóa dữ liệu & DNS**: Tích hợp cơ chế tự động phân giải DNS của TMDB sang Google DNS (`8.8.8.8`) nhằm tránh các lỗi gián đoạn kết nối do nhà mạng chặn API bên ngoài.
*   **Bảo vệ dữ liệu Mongoose**: Sử dụng Mongoose Schema Validation để lọc sạch dữ liệu đầu vào, ngăn chặn tấn công SQL/NoSQL Injection.

---

## 🚀 Hướng Dẫn Cài Đặt Và Khởi Chạy (Installation & Quickstart)

### 📋 Yêu Cầu Hệ Thống
*   Đã cài đặt **Node.js** (Phiên bản khuyến nghị: v18 trở lên).
*   Cơ sở dữ liệu **MongoDB** (Local hoặc MongoDB Atlas).
*   Tài khoản và API keys của: **Clerk**, **Stripe**, và **TMDB**.

### 1. Cấu hình Backend (Server)

1.  Truy cập vào thư mục `server`:
    ```bash
    cd server
    ```
2.  Cài đặt các gói phụ thuộc:
    ```bash
    npm install
    ```
3.  Tạo file `.env` dựa theo file `.env.example` và điền đầy đủ các thông tin cấu hình:
    ```env
    PORT=5000
    MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net
    CLERK_PUBLISHABLE_KEY=pk_test_...
    CLERK_SECRET_KEY=sk_test_...
    STRIPE_SECRET_KEY=sk_test_...
    STRIPE_WEBHOOK_SECRET=whsec_...
    TMDB_API_KEY=your_tmdb_api_key
    ```
4.  **Seed dữ liệu mẫu (Quan trọng)**: Chạy tập lệnh seed dữ liệu để khởi tạo danh sách các bộ phim bom tấn và các suất chiếu mẫu vào MongoDB:
    ```bash
    node seed_db.js
    ```
5.  Khởi chạy máy chủ Backend ở chế độ phát triển:
    ```bash
    npm run server
    ```
    *Mặc định Server sẽ chạy tại địa chỉ: `http://localhost:5000`*

### 2. Cấu hình Frontend (Client)

1.  Truy cập vào thư mục `client`:
    ```bash
    cd client
    ```
2.  Cài đặt các gói phụ thuộc:
    ```bash
    npm install
    ```
3.  Tạo file `.env` và cấu hình các khóa cần thiết:
    ```env
    VITE_API_URL=http://localhost:5000
    VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
    ```
4.  Khởi chạy Frontend ở chế độ phát triển:
    ```bash
    npm run dev
    ```
    *Ứng dụng Web sẽ được khởi chạy tại địa chỉ mặc định: `http://localhost:5173`*

---

## 📈 Định Hướng Phát Triển Tương Lai (Future Roadmaps)

*   [ ] **Cập nhật ghế thời gian thực bằng WebSockets**: Sử dụng Socket.io để khi một khách hàng đang chọn ghế, những khách hàng khác sẽ thấy ghế đó chuyển sang trạng thái "đang chọn" ngay lập tức mà không cần tải lại trang.
*   [ ] **Gửi thông báo email tự động**: Sử dụng Nodemailer để gửi hóa đơn và mã vé QR Code về email cho khách hàng sau khi thanh toán Stripe thành công.
*   [ ] **Phân tích đề xuất phim thông minh (AI recommendation)**: Đề xuất các bộ phim phù hợp với sở thích của người dùng dựa trên lịch sử đặt vé trước đó.
