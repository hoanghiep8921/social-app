---
description: "Seed the Supabase database with test data for Guardian for Elderly demo. Pass count (default 10)."
---

# Seed Database: $ARGUMENTS

## Steps

1. Parse count from `$ARGUMENTS` (default: 10).
2. Ensure local Supabase is running.
3. Create seed file `supabase/seed.sql` or run via Supabase client:

### Sample Data (Vietnamese)

**Profiles:**
- Elder: "Nguyễn Văn An" (0901234567), "Trần Thị Bé" (0912345678)
- Caregiver: "Nguyễn Thị Bình" (0923456789), "Lê Văn Cường" (0934567890)

**Guardian Pairs:**
- An ↔ Bình (active), Bé ↔ Cường (active)

**Risk Events:**
- SMS scam: "Bạn đã trúng giải 500 triệu. Nhấn link để nhận thưởng"
- Phishing: "Ngân hàng VCB thông báo tài khoản bị khóa. Xác minh tại: http://vcb-fake.com"
- Safe: "Biến động số dư TK 1234: +500,000 VND. Số dư: 5,000,000 VND"

**Alerts:**
- Mix of pending, sent, acknowledged statuses

4. Run seed: `npx supabase db reset` (applies migrations + seed)
5. Report counts per table.
