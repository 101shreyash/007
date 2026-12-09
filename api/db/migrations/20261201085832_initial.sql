-- migrate:up


CREATE TYPE user_role AS ENUM ('creator' , 'observer');

CREATE TABLE users (user_id SERIAL PRIMARY KEY , email TEXT UNIQUE NOT NULL , full_name TEXT NOT NULL ,  hash_password TEXT NOT NULL , role user_role NOT NULL , joined_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP);

CREATE TABLE groups (user_id INT NOT NULL REFERENCES users(user_id) , group_id SERIAL PRIMARY KEY , group_name VARCHAR (30) UNIQUE NOT NULL , hashed_group_passkey TEXT NOT NULL ,  group_description TEXT NOT NULL , created_date TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP);

CREATE TABLE members (userid INT NOT NULL REFERENCES users(user_id) , group_id INT NOT NULL REFERENCES groups(group_id) , member_id SERIAL PRIMARY KEY , joined_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP);



-- migrate:down

