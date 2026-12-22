FROM php:8.2-apache

# Cài đặt extension PDO MySQL cho PHP (fileinfo đã tích hợp sẵn trong PHP 8.2)
RUN docker-php-ext-install pdo pdo_mysql

# Kích hoạt module rewrite của Apache để chạy .htaccess
RUN a2enmod rewrite

# Cho phép .htaccess ghi đè cấu hình trong DocumentRoot
RUN sed -ri -e 's!AllowOverride None!AllowOverride All!g' /etc/apache2/apache2.conf /etc/apache2/conf-available/*.conf

# Sao chép mã nguồn Backend vào container
COPY . /var/www/html/

# Đảm bảo quyền ghi cho thư mục upload ảnh sách
RUN mkdir -p /var/www/html/uploads/books && chown -R www-data:www-data /var/www/html/uploads

EXPOSE 80
