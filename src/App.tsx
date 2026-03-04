import React, { useState } from 'react';
import { AppProvider } from './context/AppContext';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Schedule } from './pages/Schedule';
import { Meditation } from './pages/Meditation';
import { StudyTrails } from './pages/StudyTrails';
import { Glossary } from './pages/Glossary';
import { Hub } from './pages/Hub';
import { Flashcards } from './pages/Flashcards';
import { Simulator } from './pages/Simulator';
import { PDFChat } from './pages/PDFChat';
import { RecalculateModal } from './components/RecalculateModal';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'schedule':
        return <Schedule />;
      case 'meditation':
        return <Meditation />;
      case 'trails':
        return <StudyTrails />;
      case 'glossary':
        return <Glossary />;
      case 'hub':
        return <Hub />;
      case 'flashcards':
        return <Flashcards />;
      case 'simulator':
        return <Simulator />;
      case 'pdfchat':
        return <PDFChat />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <AppProvider>
      <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
        {renderContent()}
      </Layout>
      <RecalculateModal />
    </AppProvider>
  );
}
