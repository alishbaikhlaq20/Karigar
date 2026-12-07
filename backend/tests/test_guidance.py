def test_punjab_rule_uses_ebiz_and_is_verified(env):
    r = env.client.get("/guidance/rules?topic=trade_license&province=punjab")
    assert r.status_code == 200
    rules = r.json()["rules"]
    assert len(rules) == 1
    assert rules[0]["url"] == "https://ebiz.punjab.gov.pk/"
    assert rules[0]["verified"] is True
    assert rules[0]["last_verified"] == "2026-12-06"
    assert "business.punjab.gov.pk" not in rules[0]["url"]


def test_unverified_rule_flagged(env):
    rules = env.client.get("/guidance/rules?topic=trade_license&province=balochistan").json()["rules"]
    assert rules[0]["verified"] is False and rules[0]["last_verified"] is None


def test_ntn_is_national(env):
    rules = env.client.get("/guidance/rules?province=sindh").json()["rules"]
    keys = {r["key"] for r in rules}
    assert "ntn_registration" in keys and "trade_license_sindh" in keys
    assert "trade_license_punjab" not in keys


def test_admin_edit_disabled_without_key(env, monkeypatch):
    monkeypatch.delenv("TAXREADY_ADMIN_KEY", raising=False)
    r = env.client.put("/guidance/rules/trade_license_punjab", json={"url": "https://x.example/"})
    assert r.status_code == 403


def test_admin_edit_needs_right_key_and_resets_verified(env, monkeypatch):
    monkeypatch.setenv("TAXREADY_ADMIN_KEY", "secret")
    bad = env.client.put("/guidance/rules/trade_license_punjab", json={"url": "https://x.example/"},
                         headers={"X-Admin-Key": "nope"})
    assert bad.status_code == 403
    ok = env.client.put("/guidance/rules/trade_license_punjab", json={"url": "https://new.example/"},
                        headers={"X-Admin-Key": "secret"})
    assert ok.status_code == 200
    assert ok.json()["url"] == "https://new.example/" and ok.json()["verified"] is False
    ver = env.client.put("/guidance/rules/trade_license_punjab", json={"verified": True},
                         headers={"X-Admin-Key": "secret"})
    assert ver.json()["verified"] is True and ver.json()["last_verified"]
    assert env.client.put("/guidance/rules/nope", json={"verified": True},
                          headers={"X-Admin-Key": "secret"}).status_code == 404
