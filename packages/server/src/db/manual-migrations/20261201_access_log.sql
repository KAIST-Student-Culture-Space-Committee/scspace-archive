CREATE TABLE access_log(
    id INT AUTO_INCREMENT PRIMARY KEY,
    admin_id INT NOT NULL,
    accessed_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(50) NOT NULL,
    target_user_id INT,
    method VARCHAR(10) NOT NULL,
    path VARCHAR(255) NOT NULL
);