-- migrate:up

ALTER TABLE groups
DROP CONSTRAINT groups_user_id_fkey;

ALTER TABLE groups
ADD CONSTRAINT groups_user_id_fkey
FOREIGN KEY (user_id)
REFERENCES users(user_id)
ON DELETE CASCADE;

ALTER TABLE members
DROP CONSTRAINT members_userid_fkey;

ALTER TABLE members
ADD CONSTRAINT members_userid_fkey
FOREIGN KEY (userid)
REFERENCES users(user_id)
ON DELETE CASCADE;

ALTER TABLE members
DROP CONSTRAINT members_group_id_fkey;

ALTER TABLE members
ADD CONSTRAINT members_group_id_fkey
FOREIGN KEY (group_id)
REFERENCES groups(group_id)
ON DELETE CASCADE;


-- migrate:down
