FROM php:8.2-apache

# Cài đặt công cụ hỗ trợ Composer và extension PDO MySQL (fileinfo có sẵn trong PHP 8.2)
RUN apt-get update && apt-get install -y --no-install-recommends unzip git \
    && rm -rf /var/lib/apt/lists/* \
    && docker-php-ext-install pdo pdo_mysql

# Cài đặt Composer từ image chính thức
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# Kích hoạt module rewrite của Apache để chạy .htaccess
RUN a2enmod rewrite

# Cho phép .htaccess ghi đè cấu hình trong DocumentRoot
RUN sed -ri -e 's!AllowOverride None!AllowOverride All!g' /etc/apache2/apache2.conf /etc/apache2/conf-available/*.conf

WORKDIR /var/www/html

# Cài đặt PHP dependencies trước để tận dụng Docker layer cache
COPY composer.json /var/www/html/composer.json
RUN composer install --no-dev --optimize-autoloader --no-interaction --prefer-dist

# Sao chép mã nguồn Backend vào container
COPY . /var/www/html/

# Đảm bảo quyền ghi cho thư mục upload ảnh sách
RUN mkdir -p /var/www/html/uploads/books && chown -R www-data:www-data /var/www/html/uploads

EXPOSE 80
