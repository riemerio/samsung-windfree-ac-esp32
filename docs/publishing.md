# Before you publish logs, photos or configs

1. **Logs:** `node tools/anonymize.js raw.txt clean.txt`. Publish only the cleaned file.
2. **Photos:** remove the metadata (location, device) and crop out type plates, QR codes, faces and hands.
3. **Keys:** never commit `secrets.yaml`, a Thread dataset or compiled firmware (`.bin`).
4. **Names:** no room names of family members, SSIDs, hostnames or IP addresses.
5. **Check:** `scripts/check-private.sh /path/outside/the/repo/private-words.txt`. The word list holds your own names, one per line. Keep it out of the repository.
6. **Git identity:** every commit carries a name and an email address. Use GitHub's `noreply` address:

```
git config user.name  "your-github-name"
git config user.email "ID+your-github-name@users.noreply.github.com"
```
