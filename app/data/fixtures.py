USERS = [
    {"id": "u1001", "email": "customer01@example.local", "role": "CUSTOMER"},
    {"id": "u1002", "email": "customer02@example.local", "role": "CUSTOMER"},
    {"id": "u1003", "email": "vip01@example.local", "role": "VIP"},
    {"id": "u2001", "email": "partner01@example.local", "role": "PARTNER"},
    {"id": "u3001", "email": "cs01@example.local", "role": "CS_AGENT"},
    {"id": "u9001", "email": "admin01@example.local", "role": "ADMIN"},
    {"id": "u9999", "email": "superadmin@example.local", "role": "SUPER_ADMIN"},
]

PRODUCTS = [
    {"id": "p1001", "name": "Laptop Pro 16", "price": 2490000, "stock": 11},
    {"id": "p1002", "name": "Smart Monitor 32", "price": 790000, "stock": 24},
    {"id": "p1003", "name": "Wireless Keyboard", "price": 129000, "stock": 100},
]

ORDERS = [
    {"id": "o1001", "userId": "u1001", "status": "PAID", "total": 2490000},
    {"id": "o1002", "userId": "u1002", "status": "SHIPPING", "total": 790000},
    {"id": "o1003", "userId": "u1001", "status": "CANCELLED", "total": 129000},
]

COUPONS = [
    {"id": "c1001", "code": "WELCOME10", "discount": 10},
    {"id": "c1002", "code": "VIP30", "discount": 30},
]

CATEGORIES = [
    {"id": "cat-laptops", "name": "Laptops"},
    {"id": "cat-monitors", "name": "Monitors"},
    {"id": "cat-accessories", "name": "Accessories"},
]

NOTICES = [
    {"id": "n1001", "title": "May maintenance", "published": True},
    {"id": "n1002", "title": "Holiday shipping guide", "published": True},
]

FAQS = [
    {"id": "f1001", "question": "How do refunds work?", "category": "payments"},
    {"id": "f1002", "question": "How do I change my address?", "category": "orders"},
]

