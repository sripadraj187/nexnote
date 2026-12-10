"use client";

import { useState, useCallback, useRef, useMemo, useSyncExternalStore } from "react";
import type { CSSProperties } from "react";
import { NotebookPage as NotebookPageType, Subject, AnswerMode } from "@/types/notebook";
import { AIResponse } from "@/types/ai";
import type { ImageMediaType } from "@/types/ai";
import { getDemoResponse } from "@/lib/ai/demo";
import "./studio.css";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { RightPanel } from "@/components/layout/RightPanel";
import { NotebookDrawer } from "@/components/layout/NotebookDrawer";
import { NotebookPage } from "@/components/notebook/NotebookPage";
import { PaperSettings } from "@/components/notebook/PaperSettings";
import { EmptyState } from "@/components/notebook/EmptyState";
import { GenerationLoader } from "@/components/ai/GenerationLoader";
import { FlashcardsView } from "@/components/views/FlashcardsView";
import { PlannerView } from "@/components/views/PlannerView";
import { ImageAskView } from "@/components/views/ImageAskView";
import { SyllabusView } from "@/components/views/SyllabusView";
import { HomeView } from "@/components/views/HomeView";
import { SubjectView } from "@/components/views/SubjectView";
import { savePage, deletePage, saveCurrentPageId, subscribeStorage } from "@/lib/storage/localStorage";
import { useStoredPages, useStoredCurrentPageId } from "@/lib/storage/useNotebookStorage";
import { detectSubject } from "@/lib/subjects";
import { exportNotebookAsImage, printNotebook } from "@/lib/export/notebookExport";
import { AlertTriangle, RefreshCw, CheckSquare, BookOpen, Plus, SlidersHorizontal, PanelLeft, PenLine, LayoutTemplate } from "lucide-react";
import { HandwritingSettings } from "@/components/handwriting/HandwritingSettings";
import { PersonalFonts } from "@/components/handwriting/PersonalFonts";
import { HandwritingWizard } from "@/components/handwriting/HandwritingWizard";
import { DEFAULT_HANDWRITING, handwritingVariables, parseNewPageStyle, readNewPageStyle, saveNewPageStyle, type HandwritingPreferences } from "@/lib/handwriting/preferences";
import { usePersonalProfiles, type PersonalProfile } from "@/lib/handwriting/usePersonalProfiles";
import type { FontProfile } from "@/lib/handwriting/fonts";
import { parseNewPageLayout, readNewPageLayout, resolvePaperLayout, saveNewPageLayout, type PaperLayout } from "@/lib/notebook/paperLayout";
import "./nexscript.css";
import "./paper.css";
import { loadAISettings } from "@/components/layout/AISettingsModal";

function getAIHeaders(): Record<string, string> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const aiSettings = loadAISettings();
  if (aiSettings.provider) {
    headers["x-ai-provider"] = aiSettings.provider;
  }
  if (aiSettings.apiKey && aiSettings.provider !== "groq") {
    headers["x-api-key"] = aiSettings.apiKey;
  }
  return headers;
}

interface PendingGeneration {
  question: string;
  subject: Subject;
  mode: AnswerMode;
  imageBase64?: string;
  imageMediaType?: ImageMediaType;
  handwriting?: HandwritingPreferences;
  layout: PaperLayout;
}

export default function AppPage() {
  const pages = useStoredPages();
  const storedPageId = useStoredCurrentPageId();

  const [livePage, setLivePage] = useState<NotebookPageType | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingGeneration, setPendingGeneration] = useState<PendingGeneration | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<Subject>("auto");
  const [selectedMode, setSelectedMode] = useState<AnswerMode>("detailed");
  const [activeView, setActiveView] = useState("notebook");
  const [isSaved, setIsSaved] = useState(true);
  const pagesDrawer = useRef<HTMLDialogElement>(null);
  const toolsDrawer = useRef<HTMLDialogElement>(null);
  const handwritingDrawer = useRef<HTMLDialogElement>(null);
  const paperDrawer = useRef<HTMLDialogElement>(null);
  const [fontWizard, setFontWizard] = useState<{ privately: boolean; source: "template" | "sample" }>();
  const [draftStyles, setDraftStyles] = useState<Record<string, HandwritingPreferences>>({});
  const rawNewPageStyle = useSyncExternalStore(subscribeStorage, readNewPageStyle, () => "");
  const newPageStyle = useMemo(() => parseNewPageStyle(rawNewPageStyle), [rawNewPageStyle]);
  const rawNewPageLayout = useSyncExternalStore(subscribeStorage, readNewPageLayout, () => "");
  const newPageLayout = useMemo(() => parseNewPageLayout(rawNewPageLayout, newPageStyle?.paper), [rawNewPageLayout, newPageStyle?.paper]);
  const [layoutDraft, setLayoutDraft] = useState<PaperLayout>();
  const [handwritingNotice, setHandwritingNotice] = useState("");
  const [savingWriting, setSavingWriting] = useState(false);
  const [checkAnswerOpen, setCheckAnswerOpen] = useState(false);
  const [studentAnswerText, setStudentAnswerText] = useState("");

  const storedPage = storedPageId
    ? pages.find((p) => p.id === storedPageId) ?? null
    : null;
  const currentPage = livePage ?? storedPage;
  const pageLayout = currentPage ? resolvePaperLayout(currentPage.layout, currentPage.handwriting?.paper) : newPageLayout;
  const visibleLayout = layoutDraft ?? (isGenerating && pendingGeneration ? pendingGeneration.layout : pageLayout);
  const styleKey = currentPage?.id ?? "next-page";
  const previewStyle = draftStyles[styleKey] ?? (currentPage ? currentPage.handwriting : newPageStyle);
  const personalFonts = usePersonalProfiles(previewStyle?.mode === "handwritten" ? previewStyle.fontId : "",
    !currentPage && !draftStyles[styleKey]);
  const nextPageStyle = useMemo(() => personalFonts.futureFontId
    ? { ...(newPageStyle ?? DEFAULT_HANDWRITING), mode: "handwritten" as const, fontId: personalFonts.futureFontId }
    : newPageStyle, [newPageStyle, personalFonts.futureFontId]);
  const handwritingStyle = currentPage ? previewStyle : draftStyles[styleKey] ?? nextPageStyle;
  const writingPreferences = handwritingStyle ?? DEFAULT_HANDWRITING;
  const retryRequest: PendingGeneration | null = pendingGeneration ?? (currentPage ? {
    question: currentPage.question,
    subject: currentPage.subject,
    mode: currentPage.answerMode,
    handwriting: handwritingStyle,
    layout: pageLayout,
  } : null);

  const handleGenerate = useCallback(
    async (question: string, subject: Subject, mode: AnswerMode, imageBase64?: string, imageMediaType?: ImageMediaType,
      handwriting = nextPageStyle, layout = newPageLayout) => {
      setIsGenerating(true);
      setError(null);
      setPendingGeneration({ question, subject, mode, imageBase64, imageMediaType, handwriting, layout });
      setActiveView("notebook");
      setIsSaved(false);

      const resolvedSubject = subject === "auto" ? detectSubject(question) : subject;

      try {
        const res = await fetch("/api/generate", {
          method: "POST",
          headers: getAIHeaders(),
          body: JSON.stringify({
            question,
            subject: resolvedSubject,
            answerMode: mode,
            imageBase64,
            imageMediaType,
          }),
        });

        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error ?? `Request failed: ${res.status}`);
        }

        const data: AIResponse = await res.json();

        const newPage: NotebookPageType = {
          id: crypto.randomUUID(),
          title: data.title,
          subject: data.subject,
          question,
          blocks: data.blocks,
          answerMode: mode,
          isDemo: data.isDemo,
          handwriting,
          layout,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        setLivePage(newPage);
        saveCurrentPageId(newPage.id);
        savePage(newPage);
        setIsSaved(true);
        setPendingGeneration(null);
      } catch (err: unknown) {
        console.error("Generation failed:", err);
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while generating your notebook."
        );
      } finally {
        setIsGenerating(false);
      }
    },
    [nextPageStyle, newPageLayout]
  );

  const handleDemoQuestion = useCallback(
    (question: string, subject: Subject = detectSubject(question), mode: AnswerMode = selectedMode,
      layout = newPageLayout, handwriting = nextPageStyle) => {
      const resolvedSubject = subject === "auto" ? detectSubject(question) : subject;
      const response = getDemoResponse({ question, subject: resolvedSubject, answerMode: mode });
      const now = new Date().toISOString();
      const newPage: NotebookPageType = {
        id: crypto.randomUUID(),
        title: response.title,
        subject: response.subject,
        question,
        blocks: response.blocks,
        answerMode: mode,
        isDemo: true,
        handwriting,
        layout,
        createdAt: now,
        updatedAt: now,
      };

      setError(null);
      setActiveView("notebook");
      setPendingGeneration(null);
      setLivePage(newPage);
      saveCurrentPageId(newPage.id);
      savePage(newPage);
      setIsSaved(true);
    },
    [selectedMode, nextPageStyle, newPageLayout]
  );

  const applyPageUpdate = useCallback((base: NotebookPageType, data: AIResponse) => {
    const updatedPage: NotebookPageType = {
      ...base,
      blocks: data.blocks,
      title: data.title || base.title,
      updatedAt: new Date().toISOString(),
      isDemo: data.isDemo ?? base.isDemo,
    };
    setLivePage(updatedPage);
    savePage(updatedPage);
    setIsSaved(true);
  }, []);

  const executeCheckAnswer = useCallback(
    async (answerToVerify: string) => {
      if (!currentPage || !answerToVerify.trim()) return;
      setIsGenerating(true);
      setError(null);
      setCheckAnswerOpen(false);

      try {
        const res = await fetch("/api/follow-up", {
          method: "POST",
          headers: getAIHeaders(),
          body: JSON.stringify({
            action: "check_answer",
            question: currentPage.question,
            subject: currentPage.subject,
            answerMode: currentPage.answerMode,
            blocks: currentPage.blocks,
            studentAnswer: answerToVerify.trim(),
          }),
        });
        if (!res.ok) throw new Error("Check answer failed");
        const data: AIResponse = await res.json();
        applyPageUpdate(currentPage, data);
      } catch (err) {
        console.error("Check answer failed:", err);
        setError("Could not check your answer. Please try again.");
      } finally {
        setIsGenerating(false);
      }
    },
    [currentPage, applyPageUpdate]
  );

  const handleFollowUp = useCallback(
    async (action: string) => {
      if (!currentPage) return;

      if (action === "check_answer") {
        setCheckAnswerOpen(true);
        return;
      }

      setIsGenerating(true);
      setError(null);
      setIsSaved(false);

      try {
        const res = await fetch("/api/follow-up", {
          method: "POST",
          headers: getAIHeaders(),
          body: JSON.stringify({
            action,
            question: currentPage.question,
            subject: currentPage.subject,
            answerMode: currentPage.answerMode,
            blocks: currentPage.blocks,
          }),
        });

        if (!res.ok) throw new Error("Follow-up failed");

        const data: AIResponse = await res.json();
        applyPageUpdate(currentPage, data);
      } catch (err) {
        console.error("Follow-up failed:", err);
        setError("Follow-up action failed. Please try again.");
      } finally {
        setIsGenerating(false);
      }
    },
    [currentPage, applyPageUpdate]
  );

  const handleSave = useCallback(() => {
    if (!currentPage) return;
    savePage(currentPage);
    setIsSaved(true);
  }, [currentPage]);

  const handlePageUpdate = useCallback((updated: NotebookPageType) => {
    setLivePage(updated);
    savePage(updated);
    setIsSaved(true);
  }, []);

  const updateHandwriting = (value: HandwritingPreferences) => {
    setHandwritingNotice("");
    setDraftStyles((drafts) => ({ ...drafts, [styleKey]: value }));
  };

  const selectPersonalFont = (fontId: string) => {
    setHandwritingNotice("");
    setDraftStyles((draft) => ({
      ...draft,
      [styleKey]: { ...(draft[styleKey] ?? writingPreferences), mode: "handwritten", fontId },
    }));
  };

  const storePageHandwriting = (page: NotebookPageType, writing: HandwritingPreferences) => {
    const updated = { ...page, handwriting: writing };
    if (!savePage(updated)) throw new Error("Could not save this page's writing style. Check browser storage.");
    setLivePage(updated);
    setIsSaved(true);
  };

  const applyPaperLayout = () => {
    if (!layoutDraft) return;
    if (currentPage) {
      const updated = { ...currentPage, layout: layoutDraft };
      if (!savePage(updated)) throw new Error("Could not save this page's layout. Check browser storage.");
      setLivePage(updated);
      setIsSaved(true);
    } else {
      try { saveNewPageLayout(layoutDraft); }
      catch { throw new Error("Could not save the default page layout. Check browser storage."); }
    }
    setLayoutDraft(undefined);
    paperDrawer.current?.close();
  };

  const clearDraftStyle = (key: string) => {
    setDraftStyles((drafts) => {
      const remaining = { ...drafts };
      delete remaining[key];
      return remaining;
    });
  };

  const saveHandwriting = async () => {
    setSavingWriting(true);
    try {
      if (currentPage) {
        storePageHandwriting(currentPage, writingPreferences);
      } else {
        const isDatabaseProfile = writingPreferences.mode === "handwritten" &&
          personalFonts.profiles.some(({ source, profile }) => source === "database" && profile.id === writingPreferences.fontId);
        if (personalFonts.libraryAvailable && (isDatabaseProfile || personalFonts.futureFontId)) {
          await personalFonts.useForFuture(isDatabaseProfile ? writingPreferences.fontId : null);
        }
        saveNewPageStyle(isDatabaseProfile
          ? { ...writingPreferences, mode: "typed", fontId: DEFAULT_HANDWRITING.fontId }
          : writingPreferences);
      }
      clearDraftStyle(styleKey);
      setHandwritingNotice(currentPage ? "Preferences saved to this page." : "Preferences saved for future answers.");
    } catch (failure) {
      setHandwritingNotice(failure instanceof Error ? failure.message : "Could not save writing preferences.");
    } finally {
      setSavingWriting(false);
    }
  };

  const hasLegacyFutureFont = Boolean(newPageStyle?.mode === "handwritten" &&
    personalFonts.profiles.some(({ profile }) => profile.id === newPageStyle.fontId));
  const futureFontId = personalFonts.futureFontId ?? (hasLegacyFutureFont ? newPageStyle?.fontId ?? null : null);
  const futureFontName = personalFonts.profiles.find(({ profile }) => profile.id === futureFontId)?.profile.name;

  const changeFutureFont = async (entry: PersonalProfile | null) => {
    if (entry?.source === "database") {
      await personalFonts.useForFuture(entry.profile.id);
      if (hasLegacyFutureFont && newPageStyle) saveNewPageStyle({ ...newPageStyle, mode: "typed", fontId: DEFAULT_HANDWRITING.fontId });
    } else {
      if (personalFonts.futureFontId) await personalFonts.useForFuture(null);
      const base = newPageStyle ?? DEFAULT_HANDWRITING;
      if (entry) saveNewPageStyle({ ...base, mode: "handwritten", fontId: entry.profile.id });
      else if (hasLegacyFutureFont) saveNewPageStyle({ ...base, mode: "typed", fontId: DEFAULT_HANDWRITING.fontId });
    }
    clearDraftStyle("next-page");
  };

  const saveWizardProfile = async (profile: FontProfile, useForNext: boolean) => {
    if (!fontWizard) return;
    const storage = await personalFonts.save(profile, fontWizard.privately, useForNext);
    let notice = "Font saved. You can use it from your handwriting library.";
    if (useForNext) {
      const font = { mode: "handwritten", fontId: profile.id } as const;
      notice = "Your handwriting is active for new answers.";
      try {
        if (storage === "cloud") {
          if (personalFonts.futureFontId) await personalFonts.useForFuture(null);
          saveNewPageStyle({ ...(newPageStyle ?? DEFAULT_HANDWRITING), ...font });
        }
        else if (hasLegacyFutureFont && newPageStyle) saveNewPageStyle({ ...newPageStyle, mode: "typed", fontId: DEFAULT_HANDWRITING.fontId });
        clearDraftStyle("next-page");
        if (currentPage) {
          storePageHandwriting(currentPage, { ...writingPreferences, ...font });
          clearDraftStyle(styleKey);
        }
      } catch {
        notice = storage === "database"
          ? "Font active for future answers. This browser could not update all local page preferences."
          : "Font saved. This browser could not store the writing preference.";
      }
    } else if (fontWizard.source === "template") {
      selectPersonalFont(profile.id);
    }
    setHandwritingNotice(notice);
    setFontWizard(undefined);
  };

  const handleNewPage = useCallback(() => {
    setLivePage(null);
    setError(null);
    setPendingGeneration(null);
    setActiveView("notebook");
    saveCurrentPageId(null);
  }, []);

  const handleSelectPage = useCallback((page: NotebookPageType) => {
    setLivePage(page);
    setActiveView("notebook");
    saveCurrentPageId(page.id);
    setError(null);
    setPendingGeneration(null);
  }, []);

  const handleDeletePage = useCallback(
    (pageId: string) => {
      deletePage(pageId);
      if (currentPage?.id === pageId) {
        setLivePage(null);
        saveCurrentPageId(null);
      }
    },
    [currentPage?.id]
  );

  const handlePrint = useCallback(() => {
    if (!currentPage || personalFonts.fontLoading || !document.getElementById("notebook-export-root")) return;
    toolsDrawer.current?.close();
    void printNotebook(currentPage.title);
  }, [currentPage, personalFonts.fontLoading]);

  const handleExportImage = useCallback(async () => {
    const el = document.getElementById("notebook-export-root");
    if (!el || !currentPage || personalFonts.fontLoading) return;
    try {
      await exportNotebookAsImage(el, `${currentPage.title.replace(/\s+/g, "-").slice(0, 40)}.png`);
    } catch (e) {
      console.error("Image export failed:", e);
    }
  }, [currentPage, personalFonts.fontLoading]);

  const handleModeChange = useCallback(
    (mode: AnswerMode) => {
      setSelectedMode(mode);
      if (currentPage) {
        handleGenerate(currentPage.question, currentPage.subject, mode, undefined, undefined,
          handwritingStyle, resolvePaperLayout(currentPage.layout, currentPage.handwriting?.paper));
      }
    },
    [currentPage, handleGenerate, handwritingStyle]
  );

  const activeSubject =
    activeView.startsWith("subject-")
      ? (activeView.replace("subject-", "") as Subject)
      : null;

  const panelProps = {
    selectedMode,
    onModeChange: (mode: AnswerMode) => {
      toolsDrawer.current?.close();
      handleModeChange(mode);
    },
    onFollowUp: (action: string) => {
      toolsDrawer.current?.close();
      handleFollowUp(action);
    },
    onSave: handleSave,
    onExportPDF: handlePrint,
    onExportImage: handleExportImage,
    onPrint: handlePrint,
    canExport: activeView === "notebook" && !!currentPage && !isGenerating && !error && !personalFonts.fontLoading,
    hasPage: !!currentPage && !isGenerating,
    isSaved,
  };

  const renderMainContent = () => {
    if (activeView === "flashcards") return <FlashcardsView pages={pages} />;
    if (activeView === "planner") return <PlannerView />;
    if (activeView === "ask-image") {
      return <ImageAskView onGenerate={handleGenerate} isGenerating={isGenerating} />;
    }
    if (activeView === "notes") return <SyllabusView />;
    if (activeView === "home") {
      return (
        <HomeView
          onDemoClick={handleDemoQuestion}
          pages={pages}
          onSelectPage={handleSelectPage}
        />
      );
    }
    if (activeSubject) {
      return (
        <SubjectView
          subject={activeSubject}
          onAsk={(q) => handleGenerate(q, activeSubject, selectedMode)}
        />
      );
    }

    return (
      <div key={currentPage?.id ?? "new"} className="studio-reader flex-1 min-w-0 overflow-y-auto">
        <div className="studio-sheet" data-nx-mode={handwritingStyle?.mode}
          data-paper-style={visibleLayout.style} data-paper-margin={visibleLayout.margin}
          data-nx-personal={Boolean(personalFonts.family)}
          style={handwritingStyle ? handwritingVariables(handwritingStyle, personalFonts.family) as CSSProperties : undefined}>
          {personalFonts.fontError && !isGenerating && (
            <p className="nx-font-warning no-print" role="status">{personalFonts.fontError} This page is using a fallback font.</p>
          )}
          {isGenerating ? (
            <GenerationLoader />
          ) : error ? (
            <ErrorState
              error={error}
              onRetry={() =>
                retryRequest &&
                handleGenerate(
                  retryRequest.question,
                  retryRequest.subject,
                  retryRequest.mode,
                  retryRequest.imageBase64,
                  retryRequest.imageMediaType,
                  retryRequest.handwriting,
                  retryRequest.layout
                )
              }
              onDemo={() =>
                retryRequest &&
                handleDemoQuestion(retryRequest.question, retryRequest.subject, retryRequest.mode,
                  retryRequest.layout, retryRequest.handwriting)
              }
            />
          ) : currentPage ? (
            <NotebookPage
              page={currentPage}
              onPageUpdate={handlePageUpdate}
              isDemo={currentPage.isDemo}
            />
          ) : (
            <EmptyState onDemoClick={handleDemoQuestion} />
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="studio flex h-dvh flex-col overflow-hidden bg-[var(--workspace-bg)]">
      <header className="studio-header no-print">
        <div className="studio-header-inner">
          <button type="button" className="studio-header-button" aria-haspopup="dialog" onClick={() => pagesDrawer.current?.showModal()}>
            <PanelLeft size={17} aria-hidden="true" />
            <span>Pages</span>
          </button>
          <span className="studio-wordmark"><BookOpen size={20} aria-hidden="true" />NexNote</span>
          <div className="studio-header-actions">
            <button type="button" className="studio-header-button nx-toolbar" aria-label="New page" title="New page" onClick={handleNewPage}>
              <Plus size={17} aria-hidden="true" />
              <span>New page</span>
            </button>
            <button type="button" className="studio-header-button paper-layout-button" aria-label="Page layout" title="Page layout" aria-haspopup="dialog"
              disabled={isGenerating} onClick={() => {
                setActiveView("notebook");
                setLayoutDraft(pageLayout);
                paperDrawer.current?.showModal();
              }}>
              <LayoutTemplate size={17} aria-hidden="true" />
              <span className="paper-layout-full">Page layout</span>
              <span className="paper-layout-short">Layout</span>
            </button>
            <button type="button" className="studio-header-button nx-toolbar" aria-label="Handwriting settings" title="Handwriting settings" aria-haspopup="dialog"
              disabled={isGenerating} onClick={() => {
                setHandwritingNotice("");
                handwritingDrawer.current?.showModal();
              }}>
              <PenLine size={17} aria-hidden="true" />
              <span>Handwriting</span>
            </button>
            <button type="button" className="studio-header-button nx-toolbar" aria-label="Tools" title="Tools" aria-haspopup="dialog" onClick={() => toolsDrawer.current?.showModal()}>
              <SlidersHorizontal size={17} aria-hidden="true" />
              <span>Tools</span>
            </button>
          </div>
        </div>
      </header>

      <NotebookDrawer ref={pagesDrawer} title="Notebook pages" side="left">
        <Sidebar
          pages={pages}
          currentPageId={currentPage?.id}
          activeView={activeView}
          onViewChange={(v) => {
            setActiveView(v);
            pagesDrawer.current?.close();
          }}
          onNewPage={() => {
            pagesDrawer.current?.close();
            handleNewPage();
          }}
          onSelectPage={(p) => {
            handleSelectPage(p);
            pagesDrawer.current?.close();
          }}
          onDeletePage={handleDeletePage}
          onSubjectSelect={(id) => setSelectedSubject(id as Subject)}
        />
      </NotebookDrawer>
      <NotebookDrawer ref={paperDrawer} title="Page layout" side="right" onClose={() => {
        if (!paperDrawer.current?.open) setLayoutDraft(undefined);
      }}>
        {layoutDraft && <PaperSettings value={layoutDraft} onChange={setLayoutDraft}
          onApply={applyPaperLayout} onCancel={() => paperDrawer.current?.close()}
          hasPage={Boolean(currentPage)} handwritten={writingPreferences.mode === "handwritten"}
          writingStyle={handwritingVariables(writingPreferences, personalFonts.family) as CSSProperties} />}
      </NotebookDrawer>
      <NotebookDrawer ref={handwritingDrawer} title="NexScript" side="right" onClose={() => setFontWizard(undefined)}>
        {fontWizard ? <HandwritingWizard source={fontWizard.source} onCancel={() => setFontWizard(undefined)} onSave={saveWizardProfile} />
          : <HandwritingSettings key={styleKey} value={writingPreferences} onChange={updateHandwriting} saving={savingWriting}
          onSave={saveHandwriting} notice={handwritingNotice} personalFamily={personalFonts.family}
          onUploadSample={() => setFontWizard({ privately: false, source: "sample" })}>
          <PersonalFonts store={personalFonts} fontId={writingPreferences.mode === "handwritten" ? writingPreferences.fontId : ""}
            futureFontId={futureFontId} onUseForFuture={changeFutureFont}
            onSelect={selectPersonalFont} onCreate={(privately) => setFontWizard({ privately, source: "template" })} />
        </HandwritingSettings>}
      </NotebookDrawer>

      <div className="studio-main flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopBar
          onGenerate={handleGenerate}
          isGenerating={isGenerating}
          writingReady={personalFonts.libraryReady}
          futureFontName={futureFontName}
          onOpenHandwriting={() => handwritingDrawer.current?.showModal()}
          selectedSubject={selectedSubject}
          onSubjectChange={setSelectedSubject}
          selectedMode={selectedMode}
        />

        <main className="studio-body flex flex-1 overflow-hidden">
          {renderMainContent()}
        </main>

        <NotebookDrawer ref={toolsDrawer} title="Page tools" side="right">
          <RightPanel {...panelProps} />
        </NotebookDrawer>

        {/* Check Answer Modal */}
        {checkAnswerOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 no-print animate-fade-in">
            <div className="studio-dialog bg-[#1e2535] border border-slate-700 rounded-2xl p-6 max-w-md w-full shadow-2xl">
              <div className="flex items-center gap-2 mb-3 text-indigo-400">
                <CheckSquare className="w-5 h-5" />
                <h3 className="text-base font-semibold text-white">Check My Answer</h3>
              </div>
              <p className="text-xs text-slate-400 mb-2">Question:</p>
              <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 text-xs text-slate-300 mb-4 font-medium leading-relaxed">
                {currentPage?.question}
              </div>
              <label htmlFor="student-answer-input" className="block text-xs font-medium text-slate-300 mb-1.5">
                Enter your proposed answer / steps:
              </label>
              <input
                id="student-answer-input"
                type="text"
                value={studentAnswerText}
                onChange={(e) => setStudentAnswerText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && studentAnswerText.trim()) {
                    executeCheckAnswer(studentAnswerText);
                  }
                }}
                placeholder="e.g. x = 2 and x = 3, or a = 4 m/s²"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 outline-none mb-4"
                autoFocus
              />
              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setCheckAnswerOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => executeCheckAnswer(studentAnswerText)}
                  disabled={!studentAnswerText.trim()}
                  className="px-5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white shadow-md shadow-indigo-900/40 transition-colors"
                >
                  Verify Answer
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ErrorState({
  error,
  onRetry,
  onDemo,
}: {
  error: string;
  onRetry: () => void;
  onDemo: () => void;
}) {
  return (
    <div className="notebook-paper flex flex-col items-center justify-center min-h-96 text-center animate-fade-in">
      <div className="notebook-spiral" aria-hidden="true" />
      <AlertTriangle className="w-10 h-10 text-amber-500 mb-4" />
      <h2 className="font-semibold text-slate-800 mb-2">Couldn&apos;t generate your notebook</h2>
      <p className="text-sm text-slate-500 mb-6 max-w-xs leading-relaxed">{error}</p>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onRetry}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Try Again
        </button>
        <button
          type="button"
          onClick={onDemo}
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors"
        >
          Use Demo Answer
        </button>
      </div>
    </div>
  );
}
