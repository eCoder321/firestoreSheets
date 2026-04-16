const fs = require('fs');
const path = require('path');

function processDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDir(fullPath);
    } else if (fullPath.endsWith('route.ts')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      
      // Replace the strict serviceAccount check
      content = content.replace(
        /const serviceAccount = session\.serviceAccount;\s+if \(\!serviceAccount\) \{/g,
        'if (!session.serviceAccount && !session.oauthToken) {'
      );
      
      // In GET /api/collections where it says if (!serviceAccount) ...
      content = content.replace(
        /const serviceAccount = session\.serviceAccount;\n\n\s*if \(\!serviceAccount\) \{/,
        'if (!session.serviceAccount && !session.oauthToken) {'
      );

      // Replace getFirestore(serviceAccount)
      content = content.replace(/getFirestore\(serviceAccount\)/g, 'getFirestore(session)');

      // Just in case there are routes checking serviceAccount another way
      content = content.replace(
        /const serviceAccount = session\.serviceAccount;\s+if \(\!serviceAccount\) return NextResponse\.json\(\{ error: "Unauthorized" \}, \{ status: 401 \}\);/g,
        'if (!session.serviceAccount && !session.oauthToken) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });'
      );

      fs.writeFileSync(fullPath, content);
    }
  }
}

processDir('./src/app/api');
