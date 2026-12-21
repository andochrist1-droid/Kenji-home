import {useMemo, useState} from 'react';
import {Check, Copy, Download, FileCode2, FolderOpen} from 'lucide-react';
import type {LauncherApp, LauncherConfig, ProjectFile} from '../types/launcher';
import {generateAndroidProject} from '../data/androidProjectGenerator';

interface AndroidCodeExplorerProps {
  config: LauncherConfig;
  apps: LauncherApp[];
  onExportZip: () => void;
  exporting: boolean;
}

const GROUPS: ProjectFile['group'][] = [
  'Compilation Cloud',
  'Code Kotlin',
  'Manifeste & Ressources',
  'Projet Gradle',
  'Guide',
];

export function AndroidCodeExplorer({
  config,
  apps,
  onExportZip,
  exporting,
}: AndroidCodeExplorerProps) {
  const files = useMemo(() => generateAndroidProject(config, apps), [config, apps]);
  const [selectedPath, setSelectedPath] = useState(
    files.find((f) => f.path.endsWith('HomeScreen.kt'))?.path ?? files[0].path,
  );
  const [copied, setCopied] = useState(false);

  const activeFile = files.find((f) => f.path === selectedPath) ?? files[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const lines = activeFile.content.split('\n');

  return (
    <div className="flex flex-col gap-6">
      {/* Header summary strip */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-[#14161A] font-display">
            Projet Android natif — {config.launcherName}
          </h2>
          <p className="text-sm text-[#5A606B] mt-1">
            Kotlin et Jetpack Compose · {files.length} fichiers prêts pour Android Studio ·{' '}
            <span className="font-mono text-xs">{config.packageId}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={onExportZip}
          disabled={exporting}
          style={{backgroundColor: config.accentHex}}
          className="h-11 px-5 rounded-xl text-white text-sm font-medium inline-flex items-center justify-center gap-2 hover:opacity-92 transition-opacity cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
        >
          <Download className="w-4 h-4" />
          {exporting ? 'Préparation...' : 'Télécharger le projet (.zip)'}
        </button>
      </div>

      {/* Honest APK build explanation + Cloud GitHub Actions option */}
      <div className="bg-white rounded-2xl border border-[#E5E5E0] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="max-w-3xl">
          <h3 className="text-sm font-semibold text-[#14161A] font-display">
            Obtenir le fichier APK installable sur Android
          </h3>
          <p className="text-xs text-[#525866] leading-relaxed mt-1">
            Ce studio web ne dispose pas du compilateur Android nécessaire pour fabriquer le binaire{' '}
            <span className="font-mono">.apk</span> directement ici. L’archive ZIP inclut{' '}
            <span className="font-mono">gradlew</span>,{' '}
            <span className="font-mono">gradle-wrapper.properties</span> et le workflow{' '}
            <span className="font-mono">.github/workflows/apk.yml</span> : envoyez le dossier sur
            GitHub pour télécharger gratuitement votre vrai artefact{' '}
            <span className="font-mono">kenji-apk</span> en 2 à 3 minutes, sans installer Android
            Studio.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSelectedPath('.github/workflows/apk.yml')}
          className="h-10 px-4 rounded-xl border border-[#D8D8D2] bg-[#FAF9F7] hover:bg-[#EFEEEA] text-xs font-medium text-[#14161A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          Voir apk.yml
        </button>
      </div>

      {/* IDE Explorer Surface */}
      <div className="bg-white rounded-2xl border border-[#E5E5E0] overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[560px]">
        {/* File Tree Sidebar */}
        <div className="lg:col-span-4 xl:col-span-3 border-b lg:border-b-0 lg:border-r border-[#E5E5E0] bg-[#FAF9F7] p-4 flex flex-col gap-4 overflow-y-auto max-h-[300px] lg:max-h-[640px]">
          {GROUPS.map((group) => {
            const groupFiles = files.filter((f) => f.group === group);
            if (groupFiles.length === 0) return null;
            return (
              <div key={group} className="flex flex-col gap-1">
                <div className="flex items-center gap-1.5 px-2 pb-1 text-xs font-semibold text-[#5A606B]">
                  <FolderOpen className="w-3.5 h-3.5 opacity-70" />
                  {group}
                </div>
                {groupFiles.map((file) => {
                  const fileName = file.path.split('/').pop() ?? file.path;
                  const active = file.path === activeFile.path;
                  return (
                    <button
                      key={file.path}
                      type="button"
                      onClick={() => setSelectedPath(file.path)}
                      className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center gap-2 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#14161A] text-white font-medium'
                          : 'text-[#374151] hover:bg-[#ECECE8]'
                      }`}
                    >
                      <FileCode2 className="w-3.5 h-3.5 shrink-0 opacity-75" />
                      <span className="truncate font-mono">{fileName}</span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Code Viewer Pane */}
        <div className="lg:col-span-8 xl:col-span-9 flex flex-col bg-[#12151B] text-[#E6E9EF] overflow-hidden">
          <div className="flex items-center justify-between gap-4 px-4 py-3 border-b border-white/10 bg-[#171B22]">
            <span className="text-xs font-mono text-[#B0B7C3] truncate">{activeFile.path}</span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/16 text-xs font-medium text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Copié
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copier
                </>
              )}
            </button>
          </div>
          <div className="flex-1 overflow-auto code-scroll p-4 max-h-[580px]">
            <pre className="font-mono text-[12.5px] leading-[1.65] tabular-nums">
              <code>
                {lines.map((line, index) => (
                  <div key={index} className="flex">
                    <span className="w-10 pr-4 text-right text-[#5B6474] select-none shrink-0">
                      {index + 1}
                    </span>
                    <span className="whitespace-pre text-[#E6E9EF]">{line || ' '}</span>
                  </div>
                ))}
              </code>
            </pre>
          </div>
        </div>
      </div>

      {/* Concise 4-Step Guide to Build APK */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 pt-2">
        {[
          {
            step: '01. Exporter le ZIP',
            desc: 'Téléchargez l’archive complète : code Kotlin, icône adaptative, gradle.properties et workflow APK.',
          },
          {
            step: '02. Envoyer sur GitHub',
            desc: 'Créez un dépôt GitHub et importez tous les fichiers du ZIP (y compris le dossier .github).',
          },
          {
            step: '03. Télécharger l’APK',
            desc: 'Ouvrez Actions > APK > Run workflow, puis récupérez l’artefact kenji-apk.',
          },
          {
            step: '04. Installer & activer',
            desc: 'Installez l’APK sur Android puis choisissez Kenji Home comme application d’accueil par défaut.',
          },
        ].map((item) => (
          <div key={item.step} className="border-t border-[#D8D8D2] pt-3.5">
            <h3 className="text-sm font-semibold text-[#14161A] font-display">{item.step}</h3>
            <p className="text-xs text-[#5A606B] leading-relaxed mt-1.5">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
