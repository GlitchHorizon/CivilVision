# CivilVision - Phase 1

This is the fully functioning Phase 1 implementation of the Civil Engineering 3D Model Platform.

## Requirements Checklist
- [x] Create account & Login
- [x] Upload 3D model (GLB, OBJ, STL)
- [x] Store model in backend via ActiveStorage
- [x] View model interactively in browser (OrbitControls / Pan / Zoom)
- [x] Model Conversion Script (`convert_to_glb.py`)

*Note: Since PostgreSQL could not be installed without `sudo`, the backend uses `sqlite3` as fallback so the code remains testable and fully working.*

## Start the Backend (Rails API)
```bash
cd backend
bundle install
rails db:create db:migrate
rails server -p 3000
```

## Start the Frontend (Next.js)
```bash
# Load NVM if installed locally
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

cd frontend
npm install
PORT=3001 npm run dev
```

Visit `http://localhost:3001` in your browser.
