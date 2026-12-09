import { SpfxSecurityConfig } from '../types/portal';

export interface GeneratedSpfxFile {
  id: string;
  label: string;
  path: string;
  language: string;
  content: string;
}

export function generateSpfxFiles(config: SpfxSecurityConfig): GeneratedSpfxFile[] {
  const safeBrand = config.siteBrandName.replace(/[<>"'&]/g, '') || 'My Fresh';
  const safeTitle = config.webPartTitle.replace(/[<>"'&]/g, '') || 'My Fresh Intranet Portal';

  const permissionRequests = config.enableGraphRead
    ? [
        {
          resource: 'Microsoft Graph',
          scope: 'User.Read',
        },
        {
          resource: 'Microsoft Graph',
          scope: 'Sites.Read.All',
        },
      ]
    : [];

  const packageSolution = {
    $schema:
      'https://developer.microsoft.com/json-schemas/spfx-build/package-solution.schema.json',
    solution: {
      name: 'my-fresh-portal-client-side-solution',
      id: '8f3c6a2b-5d4e-4b71-9b9c-21f4f9c7a101',
      version: '1.0.0.0',
      includeClientSideAssets: true,
      skipFeatureDeployment: false,
      isDomainIsolated: config.domainIsolated,
      webApiPermissionRequests: permissionRequests,
      developer: {
        name: 'Internal Workplace Engineering',
        websiteUrl: 'https://intranet.contoso.com',
        privacyUrl: 'https://intranet.contoso.com/privacy',
        termsOfUseUrl: 'https://intranet.contoso.com/terms',
        mpnId: 'Undefined-1.19.0',
      },
      metadata: {
        shortDescription: {
          default: 'Hardened My Fresh SharePoint Intranet Web Part',
        },
        longDescription: {
          default:
            'CSP-compliant, zero-CDN SPFx intranet dashboard with strict input sanitization and least-privilege SharePoint REST bindings.',
        },
        categories: ['Productivity'],
      },
      features: [
        {
          title: 'My Fresh Portal Feature',
          description: 'Provisions the isolated My Fresh web part securely.',
          id: '4d9c0a12-8b72-4c9a-9a14-0e33d8b10b22',
          version: '1.0.0.0',
        },
      ],
    },
    paths: {
      zippedPackage: 'solution/my-fresh-portal.sppkg',
    },
  };

  const manifest = {
    $schema:
      'https://developer.microsoft.com/json-schemas/spfx-build/client-side-web-part-manifest.schema.json',
    id: '2a14c8f0-91b7-4e8a-b88d-1f42c57e9203',
    alias: 'MyFreshPortalWebPart',
    componentType: 'WebPart',
    version: '*',
    manifestVersion: 2,
    requiresCustomScript: false,
    supportedHosts: ['SharePointWebPart', 'SharePointFullPage'],
    supportsThemeVariants: true,
    preconfiguredEntries: [
      {
        groupId: '5c03119e-3074-46fd-976b-c60198311f70',
        group: { default: 'My Fresh Intranet' },
        title: { default: safeTitle },
        description: {
          default: 'Secure, CSP-compliant My Fresh intranet portal web part.',
        },
        officeFabricIconFontName: 'Page',
        properties: {
          brandTitle: safeBrand,
          enableRestFeed: config.dataSource === 'sharepoint-rest',
        },
      },
    ],
  };

  const webPartTs = `import * as React from 'react';
import * as ReactDom from 'react-dom';
import { Version } from '@microsoft/sp-core-library';
import {
  type IPropertyPaneConfiguration,
  PropertyPaneTextField,
  PropertyPaneToggle
} from '@microsoft/sp-property-pane';
import { BaseClientSideWebPart } from '@microsoft/sp-webpart-base';
import MyFreshPortal, { type IMyFreshPortalProps } from './components/MyFreshPortal';

export interface IMyFreshPortalWebPartProps {
  brandTitle: string;
  enableRestFeed: boolean;
}

export default class MyFreshPortalWebPart extends BaseClientSideWebPart<IMyFreshPortalWebPartProps> {
  public render(): void {
    const element: React.ReactElement<IMyFreshPortalProps> = React.createElement(
      MyFreshPortal,
      {
        brandTitle: this.properties.brandTitle || '${safeBrand}',
        userDisplayName: this.context.pageContext.user.displayName,
        userEmail: this.context.pageContext.user.email,
        siteAbsoluteUrl: this.context.pageContext.web.absoluteUrl,
        spHttpClient: this.context.spHttpClient,
        enableRestFeed: this.properties.enableRestFeed
      }
    );

    ReactDom.render(element, this.domElement);
  }

  protected onDispose(): void {
    ReactDom.unmountComponentAtNode(this.domElement);
  }

  protected get dataVersion(): Version {
    return Version.parse('1.0');
  }

  protected getPropertyPaneConfiguration(): IPropertyPaneConfiguration {
    return {
      pages: [
        {
          header: { description: 'My Fresh Web Part Security & Branding' },
          groups: [
            {
              groupName: 'Portal Settings',
              groupFields: [
                PropertyPaneTextField('brandTitle', {
                  label: 'Hero Brand Title'
                }),
                PropertyPaneToggle('enableRestFeed', {
                  label: 'Load live SharePoint Site Pages via SPHttpClient',
                  onText: 'Enabled (Same-Origin SPHttpClient)',
                  offText: 'Sample Data Only'
                })
              ]
            }
          ]
        }
      ]
    };
  }
}
`;

  const componentTsx = `import * as React from 'react';
import * as THREE from 'three';
import { SPHttpClient, type SPHttpClientResponse } from '@microsoft/sp-http';
import styles from './MyFreshPortal.module.scss';

export interface IMyFreshPortalProps {
  brandTitle: string;
  userDisplayName: string;
  userEmail: string;
  siteAbsoluteUrl: string;
  spHttpClient: SPHttpClient;
  enableRestFeed: boolean;
}

interface IPageItem {
  id: number;
  title: string;
  modified: string;
  url: string;
}

// Strict URL allowlist blocking javascript: and data: URIs
function toSafeSharePointUrl(rawUrl: string, siteRoot: string): string {
  try {
    const parsed = new URL(rawUrl, siteRoot);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    return '#';
  }
  return '#';
}

export default function MyFreshPortal(props: IMyFreshPortalProps): React.ReactElement {
  const heroCanvasRef = React.useRef<HTMLDivElement | null>(null);
  const [pages, setPages] = React.useState<IPageItem[]>([]);
  const [activeM365Tab, setActiveM365Tab] = React.useState<string>('pinned');
  const [interests, setInterests] = React.useState<string[]>([
    'Breadmaking', 'Yoga', 'Gardening', 'Hiking', 'Music'
  ]);
  const [newInterest, setNewInterest] = React.useState<string>('');
  const [statusError, setStatusError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const mount = heroCanvasRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth || 640, mount.clientHeight || 240);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const geo = new THREE.PlaneGeometry(2, 2);
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uScroll: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position,1.0); }',
      fragmentShader: 'uniform float uScroll; varying vec2 vUv; void main(){ float d=distance(vUv, vec2(0.72, 0.78 - uScroll*0.14)); float halo=exp(-d*3.6)*(0.14 + uScroll*0.06); gl_FragColor=vec4(vec3(1.0,0.93,0.82)*halo, clamp(halo, 0.0, 0.22)); }'
    });
    scene.add(new THREE.Mesh(geo, mat));

    let frameId = 0;
    const renderOnce = (): void => {
      mat.uniforms.uScroll.value = Math.min(1, window.scrollY / 600);
      renderer.render(scene, camera);
    };
    const onScroll = (): void => {
      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(renderOnce);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    renderOnce();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', onScroll);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  React.useEffect(() => {
    if (!props.enableRestFeed) return;

    const endpoint = \`\${props.siteAbsoluteUrl}/_api/web/lists/getbytitle('Site%20Pages')/items?$select=Id,Title,Modified,FileRef&$top=12&$orderby=Modified desc\`;

    props.spHttpClient
      .get(endpoint, SPHttpClient.configurations.v1)
      .then((res: SPHttpClientResponse) => {
        if (!res.ok) throw new Error(\`SharePoint REST returned \${res.status}\`);
        return res.json();
      })
      .then((data: { value?: Array<{ Id: number; Title: string; Modified: string; FileRef: string }> }) => {
        const mapped = (data.value || []).map((item) => ({
          id: item.Id,
          title: item.Title || 'Untitled Page',
          modified: new Date(item.Modified).toLocaleDateString(),
          url: toSafeSharePointUrl(item.FileRef, props.siteAbsoluteUrl)
        }));
        setPages(mapped);
        setStatusError(null);
      })
      .catch((err: Error) => {
        setStatusError(err.message);
      });
  }, [props.enableRestFeed, props.siteAbsoluteUrl, props.spHttpClient]);

  const handleAddInterest = (e: React.FormEvent): void => {
    e.preventDefault();
    const cleaned = newInterest.trim().slice(0, 32);
    if (cleaned && !interests.includes(cleaned)) {
      setInterests([...interests, cleaned]);
      setNewInterest('');
    }
  };

  return (
    <section className={styles.portalRoot}>
      <div className={styles.heroBanner}>
        <div className={styles.heroOverlay} style={{ position: 'relative' }}>
          <div ref={heroCanvasRef} style={{ position: 'absolute', inset: 0, zIndex: 0 }} aria-hidden="true" />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <h1 className={styles.heroTitle}>{props.brandTitle}</h1>
            <p className={styles.heroSubtitle}>
              Signed in securely as {props.userDisplayName} ({props.userEmail})
            </p>
          </div>
        </div>
        <aside className={styles.profileCard}>
          <strong>{props.userDisplayName}</strong>
          <span>Systems &amp; Services</span>
        </aside>
      </div>

      <div className={styles.gridRow}>
        <div className={styles.card}>
          <h2>My Microsoft 365</h2>
          <div className={styles.tileRow}>
            {['pinned', 'recent', 'events', 'tasks'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveM365Tab(tab)}
                className={activeM365Tab === tab ? styles.tileActive : styles.tile}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.card}>
          <h2>My interests and skills</h2>
          <div className={styles.chipWrap}>
            {interests.map((item) => (
              <span key={item} className={styles.chip}>{item}</span>
            ))}
          </div>
          <form onSubmit={handleAddInterest} className={styles.addForm}>
            <input
              type="text"
              value={newInterest}
              onChange={(e) => setNewInterest(e.target.value)}
              placeholder="Add an interest..."
              maxLength={32}
            />
            <button type="submit">Add</button>
          </form>
        </div>
      </div>

      <div className={styles.card}>
        <h2>My Pages</h2>
        {statusError && <p className={styles.errorText}>{statusError}</p>}
        <div className={styles.pagesGrid}>
          {pages.map((pg) => (
            <a key={pg.id} href={pg.url} className={styles.pageItem}>
              <span className={styles.pageIcon} aria-hidden="true">DOC</span>
              <div>
                <div className={styles.pageTitle}>{pg.title}</div>
                <div className={styles.pageMeta}>{pg.modified}</div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
`;

  const moduleScss = `.portalRoot {
  font-family: "Segoe UI", system-ui, -apple-system, sans-serif;
  background: #f3f2f5;
  color: #1f1d2b;
  padding: 16px;
}

.heroBanner {
  display: grid;
  grid-template-columns: 3fr 1fr;
  border-radius: 6px;
  overflow: hidden;
  background: #251d3a;
  color: #ffffff;
  margin-bottom: 16px;
}

.heroOverlay {
  padding: 32px 24px;
  background: linear-gradient(120deg, #526273 0%, #857360 100%);
}

.heroTitle {
  margin: 0;
  font-size: 32px;
  font-weight: 600;
}

.heroSubtitle {
  margin: 8px 0 0;
  font-size: 13px;
  opacity: 0.92;
}

.profileCard {
  padding: 20px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 6px;
  background: #251d3a;
}

.gridRow {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 16px;
  margin-bottom: 16px;
}

.card {
  background: #ffffff;
  border: 1px solid #e2e2e8;
  border-radius: 6px;
  padding: 16px;
}

.tileRow {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.tile,
.tileActive {
  padding: 10px 14px;
  border-radius: 4px;
  border: 1px solid #d4d4dc;
  background: #ffffff;
  cursor: pointer;
  text-transform: capitalize;
}

.tileActive {
  background: #a8007b;
  border-color: #a8007b;
  color: #ffffff;
}

.chipWrap {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 10px;
}

.chip {
  padding: 4px 10px;
  border-radius: 999px;
  background: #f7f7f9;
  border: 1px solid #dcdce2;
  font-size: 12px;
}

.addForm {
  display: flex;
  gap: 8px;
}

.pagesGrid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 12px;
}

.pageItem {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  text-decoration: none;
  color: inherit;
}

.pageIcon {
  width: 34px;
  height: 34px;
  border-radius: 4px;
  background: #a8007b;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 700;
  flex-shrink: 0;
}

.pageTitle {
  font-size: 13px;
  font-weight: 600;
}

.pageMeta {
  font-size: 11px;
  color: #5c596b;
}

.errorText {
  color: #b91c1c;
  font-size: 12px;
}
`;

  const packageJson = `{
  "name": "my-fresh-portal",
  "version": "1.0.0",
  "private": true,
  "engines": {
    "node": ">=18.17.1 <19.0.0"
  },
  "scripts": {
    "build": "gulp bundle --ship && gulp package-solution --ship",
    "clean": "gulp clean"
  },
  "dependencies": {
    "@microsoft/sp-core-library": "1.19.0",
    "@microsoft/sp-http": "1.19.0",
    "@microsoft/sp-lodash-subset": "1.19.0",
    "@microsoft/sp-property-pane": "1.19.0",
    "@microsoft/sp-webpart-base": "1.19.0",
    "react": "17.0.1",
    "react-dom": "17.0.1",
    "three": "^0.170.0"
  },
  "devDependencies": {
    "@microsoft/sp-build-web": "1.19.0",
    "@microsoft/sp-module-interfaces": "1.19.0",
    "@types/react": "17.0.45",
    "@types/react-dom": "17.0.17",
    "@types/three": "^0.170.0",
    "gulp": "4.0.2",
    "typescript": "4.7.4"
  }
}
`;

  const securityGuide = `# Secure SPFx Deployment Guide — ${safeTitle}

## Why This Package Is Hardened for SharePoint Online
1. **Domain Isolation (${config.domainIsolated ? 'ENABLED' : 'OPTIONAL'})**:
   \`isDomainIsolated: ${config.domainIsolated}\` in \`config/package-solution.json\` runs the web part inside a dedicated SharePoint App Domain iframe so it cannot share cookies or ambient tokens with other third-party web parts.
2. **No Custom Scripts Required**:
   \`requiresCustomScript: false\` in the web part manifest allows deployment on modern SharePoint sites even when tenant-wide Custom Script is disabled.
3. **Strict Content Security Policy (Zero External CDNs)**:
   All styles (\`MyFreshPortal.module.scss\`), UI icons, and vector graphics are bundled inside the \`.sppkg\`. Zero external font CDNs, zero \`eval()\`, and zero unverified third-party image hosts are referenced.
4. **XSS-Safe Rendering & URL Validation**:
   Uses React JSX text bindings only (never \`innerHTML\` or \`dangerouslySetInnerHTML\`) and validates every SharePoint link with \`toSafeSharePointUrl()\`, blocking \`javascript:\` and \`data:\` schemes.
5. **Least-Privilege Permissions**:
   ${config.enableGraphRead ? 'Requests only read-only Graph scopes (User.Read, Sites.Read.All) approved by a SharePoint Admin.' : 'Uses same-origin SPHttpClient only with zero extra Microsoft Graph tenant-wide API permission requests.'}

## Steps to Build and Upload to SharePoint
1. Unzip this folder and open a terminal inside it.
2. Scaffold missing SPFx config files if needed with \`yo @microsoft/sharepoint\` (SPFx 1.19, React) and copy \`src/\` + \`config/package-solution.json\`.
3. Run \`npm install\` then \`gulp bundle --ship && gulp package-solution --ship\`.
4. Upload \`sharepoint/solution/my-fresh-portal.sppkg\` to your **SharePoint Tenant App Catalog**.
5. Approve any requested permissions in **SharePoint Admin Center -> API access** (if Graph read is enabled), then add **${safeTitle}** to any Modern SharePoint page.
`;

  return [
    {
      id: 'package-solution',
      label: 'package-solution.json',
      path: 'config/package-solution.json',
      language: 'json',
      content: JSON.stringify(packageSolution, null, 2),
    },
    {
      id: 'manifest',
      label: 'Manifest JSON',
      path: 'src/webparts/myFreshPortal/MyFreshPortalWebPart.manifest.json',
      language: 'json',
      content: JSON.stringify(manifest, null, 2),
    },
    {
      id: 'webpart',
      label: 'WebPart.ts',
      path: 'src/webparts/myFreshPortal/MyFreshPortalWebPart.ts',
      language: 'typescript',
      content: webPartTs,
    },
    {
      id: 'component',
      label: 'MyFreshPortal.tsx',
      path: 'src/webparts/myFreshPortal/components/MyFreshPortal.tsx',
      language: 'tsx',
      content: componentTsx,
    },
    {
      id: 'scss',
      label: 'MyFreshPortal.module.scss',
      path: 'src/webparts/myFreshPortal/components/MyFreshPortal.module.scss',
      language: 'scss',
      content: moduleScss,
    },
    {
      id: 'package-json',
      label: 'package.json',
      path: 'package.json',
      language: 'json',
      content: packageJson,
    },
    {
      id: 'guide',
      label: 'SECURITY_GUIDE.md',
      path: 'SECURITY_DEPLOYMENT_GUIDE.md',
      language: 'markdown',
      content: securityGuide,
    },
  ];
}

export function generateStandaloneHtmlSnapshot(brandTitle: string): string {
  const safeBrand = brandTitle.replace(/[<>"'&]/g, '') || 'My Fresh';
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'self' 'unsafe-inline'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline';" />
  <title>${safeBrand} — Offline Inline HTML Preview</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: "Segoe UI", system-ui, sans-serif; background: #f3f2f5; color: #1f1d2b; }
    .topbar { background: #24213b; color: #fff; padding: 10px 20px; font-size: 13px; font-weight: 600; }
    .brandbar { background: #a8007b; color: #fff; padding: 12px 20px; font-weight: 700; letter-spacing: 0.04em; }
    .wrap { max-width: 1180px; margin: 20px auto; padding: 0 16px; display: grid; gap: 16px; }
    .hero { display: grid; grid-template-columns: 3fr 1fr; border-radius: 6px; overflow: hidden; background: #251d3a; color: #fff; }
    .hero-left { padding: 48px 28px; background: linear-gradient(125deg, #6d8cb0, #857360); }
    .hero-left h1 { margin: 0; font-size: 34px; }
    .hero-right { padding: 20px; display: flex; flex-direction: column; justify-content: center; gap: 6px; font-size: 13px; }
    .grid { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; }
    .card { background: #fff; border: 1px solid #e2e2e8; border-radius: 6px; padding: 16px; }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .chip { background: #f7f7f9; border: 1px solid #dcdce2; border-radius: 999px; padding: 4px 10px; font-size: 12px; }
  </style>
</head>
<body>
  <div class="topbar">SharePoint · ${safeBrand}</div>
  <div class="brandbar">FRESH — My Fresh</div>
  <main class="wrap">
    <section class="hero">
      <div class="hero-left"><h1>${safeBrand}</h1></div>
      <aside class="hero-right">
        <strong>John Smith</strong>
        <span>IT Administrator · Systems &amp; Services</span>
      </aside>
    </section>
    <section class="grid">
      <div class="card">
        <h2>My news based on interests and skills</h2>
        <p id="news-status">Loading curated intranet articles safely with textContent bindings...</p>
      </div>
      <div class="card">
        <h2>My interests and skills</h2>
        <div id="interest-list" class="chips"></div>
      </div>
    </section>
  </main>
  <script>
    (function () {
      var interests = ["Breadmaking", "Yoga", "Gardening", "Permaculture", "Hiking", "Music", "Woodwork"];
      var container = document.getElementById("interest-list");
      interests.forEach(function (label) {
        var el = document.createElement("span");
        el.className = "chip";
        el.textContent = label;
        container.appendChild(el);
      });
      document.getElementById("news-status").textContent =
        "Showing 3 curated articles (Microsoft Word Tutorial, Annual Hike for Charity, SharePoint Classic Term Store).";
    })();
  </script>
</body>
</html>`;
}
