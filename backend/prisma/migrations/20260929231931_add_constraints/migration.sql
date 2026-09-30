
ALTER TABLE "products"
ADD CONSTRAINT "price_not_negative"
CHECK ("price" >= 0);


ALTER TABLE "reviews"
ADD CONSTRAINT "review rating between 1 and 5"
CHECK ("rating" between 1 and 5);


ALTER TABLE "transactions"
ADD CONSTRAINT "buyer can not buy his product"
CHECK ("seller_id" != "buyer_id");



ALTER TABLE "friendships"
ADD CONSTRAINT "can't invite yourself"
CHECK ("requester_id" != "addressee_id");