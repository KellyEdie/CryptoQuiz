"use client";

import { ethers } from "ethers";
import { useMemo, useRef, useState } from "react";
import { useFhevm } from "@/fhevm/useFhevm";
import { MetaMaskProvider } from "@/hooks/metamask/useMetaMaskProvider";
import { MetaMaskEthersSignerProvider, useMetaMaskEthersSigner } from "@/hooks/metamask/useMetaMaskEthersSigner";
import { GenericStringInMemoryStorage } from "@/fhevm/GenericStringStorage";
import { useCryptoQuiz } from "@/hooks/useCryptoQuiz";

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #ffffff 0%, #f5f9fa 100%)',
    padding: '40px 20px',
  },
  header: {
    maxWidth: '1200px',
    margin: '0 auto 40px',
    textAlign: 'center' as const,
  },
  title: {
    fontSize: '48px',
    fontWeight: '700',
    background: 'linear-gradient(135deg, #14b8a6 0%, #0891b2 50%, #8b5a3c 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    marginBottom: '12px',
  },
  subtitle: {
    fontSize: '18px',
    color: '#64748b',
    fontWeight: '500',
  },
  mainContent: {
    maxWidth: '1200px',
    margin: '0 auto',
  },
  connectCard: {
    background: 'white',
    borderRadius: '24px',
    padding: '60px 40px',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
    textAlign: 'center' as const,
    maxWidth: '500px',
    margin: '0 auto',
  },
  connectTitle: {
    fontSize: '28px',
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: '16px',
  },
  connectDescription: {
    fontSize: '16px',
    color: '#64748b',
    marginBottom: '32px',
    lineHeight: '1.6',
  },
  buttonPrimary: {
    background: 'linear-gradient(135deg, #14b8a6 0%, #0891b2 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    padding: '16px 32px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 12px rgba(20, 184, 166, 0.3)',
  },
  buttonSecondary: {
    background: 'linear-gradient(135deg, #a0836b 0%, #8b5a3c 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    padding: '14px 24px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 12px rgba(139, 90, 60, 0.3)',
  },
  buttonDisabled: {
    background: '#e2e8f0',
    color: '#94a3b8',
    cursor: 'not-allowed',
    boxShadow: 'none',
  },
  infoCard: {
    background: 'white',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 2px 12px rgba(0, 0, 0, 0.06)',
    marginBottom: '24px',
  },
  cardTitle: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: '16px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  infoGrid: {
    display: 'grid',
    gap: '12px',
  },
  infoRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px',
    background: '#f8fafc',
    borderRadius: '8px',
  },
  infoLabel: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#64748b',
  },
  infoValue: {
    fontSize: '14px',
    fontWeight: '500',
    color: '#1e293b',
    wordBreak: 'break-all' as const,
    maxWidth: '70%',
    textAlign: 'right' as const,
  },
  inputGroup: {
    marginBottom: '16px',
  },
  inputLabel: {
    display: 'block',
    fontSize: '14px',
    fontWeight: '600',
    color: '#475569',
    marginBottom: '8px',
  },
  input: {
    width: '100%',
    padding: '14px 16px',
    fontSize: '16px',
    border: '2px solid #e2e8f0',
    borderRadius: '10px',
    outline: 'none',
    transition: 'all 0.3s ease',
    boxSizing: 'border-box' as const,
  },
  buttonGroup: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '12px',
    marginTop: '24px',
  },
  statusBadge: {
    display: 'inline-block',
    padding: '6px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
  },
  statusSuccess: {
    background: '#d1fae5',
    color: '#065f46',
  },
  statusError: {
    background: '#fee2e2',
    color: '#991b1b',
  },
  statusWarning: {
    background: '#fef3c7',
    color: '#92400e',
  },
  statusInfo: {
    background: '#dbeafe',
    color: '#1e40af',
  },
  messageBox: {
    padding: '16px',
    borderRadius: '12px',
    background: '#f0fdfa',
    border: '2px solid #99f6e4',
    marginTop: '16px',
  },
  messageText: {
    fontSize: '14px',
    color: '#134e4a',
    fontWeight: '500',
    lineHeight: '1.5',
  },
  resultsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '16px',
    marginTop: '16px',
  },
  resultCard: {
    padding: '20px',
    background: 'linear-gradient(135deg, #f0fdfa 0%, #ccfbf1 100%)',
    borderRadius: '12px',
    border: '2px solid #99f6e4',
  },
  resultLabel: {
    fontSize: '12px',
    fontWeight: '600',
    color: '#0f766e',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.5px',
    marginBottom: '8px',
  },
  resultValue: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#134e4a',
    wordBreak: 'break-all' as const,
  },
};

function AppInner() {
  const {
    provider,
    chainId,
    accounts,
    isConnected,
    connect,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
    initialMockChains,
  } = useMetaMaskEthersSigner();

  const { instance, status, error } = useFhevm({
    provider,
    chainId,
    initialMockChains,
    enabled: true,
  });

  const storage = useMemo(() => new GenericStringInMemoryStorage(), []);

  const quiz = useCryptoQuiz({
    instance,
    storage,
    chainId,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
  });

  const [quizId, setQuizId] = useState<number>(1);
  const [localScore, setLocalScore] = useState<number>(0);

  if (!isConnected) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.title}>🔐 CryptoQuiz</h1>
          <p style={styles.subtitle}>Secure Quiz Platform with Fully Homomorphic Encryption</p>
        </div>
        <div style={styles.connectCard}>
          <h2 style={styles.connectTitle}>Welcome to CryptoQuiz</h2>
          <p style={styles.connectDescription}>
            Connect your MetaMask wallet to start submitting encrypted quiz scores and evaluating your results using FHE technology.
          </p>
          <button 
            style={styles.buttonPrimary}
            onClick={connect}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 20px rgba(20, 184, 166, 0.4)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(20, 184, 166, 0.3)';
            }}
          >
            Connect MetaMask Wallet
          </button>
        </div>
      </div>
    );
  }

  const getStatusBadgeStyle = () => {
    if (status === 'ready') return { ...styles.statusBadge, ...styles.statusSuccess };
    if (error) return { ...styles.statusBadge, ...styles.statusError };
    return { ...styles.statusBadge, ...styles.statusInfo };
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>🔐 CryptoQuiz</h1>
        <p style={styles.subtitle}>Secure Quiz Platform with Fully Homomorphic Encryption</p>
      </div>

      <div style={styles.mainContent}>
        {/* Connection Info Card */}
        <div style={styles.infoCard}>
          <h3 style={styles.cardTitle}>
            <span>📡</span> Connection Status
          </h3>
          <div style={styles.infoGrid}>
            <div style={styles.infoRow}>
              <span style={styles.infoLabel}>Network Chain ID</span>
              <span style={styles.infoValue}>{chainId ?? 'Unknown'}</span>
            </div>
            <div style={styles.infoRow}>
              <span style={styles.infoLabel}>FHEVM Status</span>
              <span style={getStatusBadgeStyle()}>{status.toUpperCase()}</span>
            </div>
            {error && (
              <div style={styles.infoRow}>
                <span style={styles.infoLabel}>System Error</span>
                <span style={{ ...styles.infoValue, color: '#dc2626' }}>{error.message}</span>
              </div>
            )}
          </div>
        </div>

        {/* Quiz Configuration Card */}
        <div style={styles.infoCard}>
          <h3 style={styles.cardTitle}>
            <span>⚙️</span> Quiz Configuration
          </h3>
          <div style={styles.inputGroup}>
            <label style={styles.inputLabel}>Quiz ID</label>
            <input
              type="number"
              value={quizId}
              onChange={(e) => setQuizId(Number(e.target.value))}
              style={styles.input}
              onFocus={(e) => e.currentTarget.style.borderColor = '#14b8a6'}
              onBlur={(e) => e.currentTarget.style.borderColor = '#e2e8f0'}
              placeholder="Enter quiz identifier"
            />
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.inputLabel}>Your Score</label>
            <input
              type="number"
              value={localScore}
              onChange={(e) => setLocalScore(Number(e.target.value))}
              style={styles.input}
              onFocus={(e) => e.currentTarget.style.borderColor = '#14b8a6'}
              onBlur={(e) => e.currentTarget.style.borderColor = '#e2e8f0'}
              placeholder="Enter your quiz score"
              min="0"
            />
          </div>

          {/* Action Buttons */}
          <div style={styles.buttonGroup}>
            <button
              disabled={!quiz.canSubmit(localScore)}
              onClick={() => quiz.submitScore(quizId, localScore)}
              style={{
                ...styles.buttonSecondary,
                ...(quiz.canSubmit(localScore) ? {} : styles.buttonDisabled),
              }}
              onMouseOver={(e) => {
                if (quiz.canSubmit(localScore)) {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 6px 20px rgba(139, 90, 60, 0.4)';
                }
              }}
              onMouseOut={(e) => {
                if (quiz.canSubmit(localScore)) {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(139, 90, 60, 0.3)';
                }
              }}
            >
              🔒 Submit Encrypted Score
            </button>
            <button
              disabled={!quiz.canEvaluate(quizId)}
              onClick={() => quiz.evaluatePass(quizId)}
              style={{
                ...styles.buttonSecondary,
                ...(quiz.canEvaluate(quizId) ? {} : styles.buttonDisabled),
              }}
              onMouseOver={(e) => {
                if (quiz.canEvaluate(quizId)) {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 6px 20px rgba(139, 90, 60, 0.4)';
                }
              }}
              onMouseOut={(e) => {
                if (quiz.canEvaluate(quizId)) {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(139, 90, 60, 0.3)';
                }
              }}
            >
              ✅ Evaluate Pass Status
            </button>
            <button
              disabled={!quiz.isDeployed}
              onClick={() => quiz.refreshHandles(quizId)}
              style={{
                ...styles.buttonSecondary,
                ...(quiz.isDeployed ? {} : styles.buttonDisabled),
              }}
              onMouseOver={(e) => {
                if (quiz.isDeployed) {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 6px 20px rgba(139, 90, 60, 0.4)';
                }
              }}
              onMouseOut={(e) => {
                if (quiz.isDeployed) {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(139, 90, 60, 0.3)';
                }
              }}
            >
              🔄 Refresh Data
            </button>
            <button
              disabled={!quiz.canDecryptScore(quizId)}
              onClick={() => quiz.decryptScore(quizId)}
              style={{
                ...styles.buttonSecondary,
                ...(quiz.canDecryptScore(quizId) ? {} : styles.buttonDisabled),
              }}
              onMouseOver={(e) => {
                if (quiz.canDecryptScore(quizId)) {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 6px 20px rgba(139, 90, 60, 0.4)';
                }
              }}
              onMouseOut={(e) => {
                if (quiz.canDecryptScore(quizId)) {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(139, 90, 60, 0.3)';
                }
              }}
            >
              🔓 Decrypt Score
            </button>
            <button
              disabled={!quiz.canDecryptPass(quizId)}
              onClick={() => quiz.decryptPass(quizId)}
              style={{
                ...styles.buttonSecondary,
                ...(quiz.canDecryptPass(quizId) ? {} : styles.buttonDisabled),
              }}
              onMouseOver={(e) => {
                if (quiz.canDecryptPass(quizId)) {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 6px 20px rgba(139, 90, 60, 0.4)';
                }
              }}
              onMouseOut={(e) => {
                if (quiz.canDecryptPass(quizId)) {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(139, 90, 60, 0.3)';
                }
              }}
            >
              🔓 Decrypt Pass Status
            </button>
          </div>

          {/* Status Message */}
          {quiz.message && (
            <div style={styles.messageBox}>
              <p style={styles.messageText}>💬 {quiz.message}</p>
            </div>
          )}
        </div>

        {/* Results Card */}
        <div style={styles.infoCard}>
          <h3 style={styles.cardTitle}>
            <span>📊</span> Quiz Results
          </h3>
          <div style={styles.resultsGrid}>
            <div style={styles.resultCard}>
              <div style={styles.resultLabel}>Encrypted Score Handle</div>
              <div style={styles.resultValue}>
                {quiz.scoreHandle ? (quiz.scoreHandle === ethers.ZeroHash ? '—' : `${quiz.scoreHandle.slice(0, 10)}...`) : '—'}
              </div>
            </div>
            <div style={styles.resultCard}>
              <div style={styles.resultLabel}>Decrypted Score</div>
              <div style={styles.resultValue}>
                {quiz.scoreClear !== undefined ? quiz.scoreClear : '—'}
              </div>
            </div>
            <div style={styles.resultCard}>
              <div style={styles.resultLabel}>Encrypted Pass Handle</div>
              <div style={styles.resultValue}>
                {quiz.passHandle ? (quiz.passHandle === ethers.ZeroHash ? '—' : `${quiz.passHandle.slice(0, 10)}...`) : '—'}
              </div>
            </div>
            <div style={styles.resultCard}>
              <div style={styles.resultLabel}>Pass Status</div>
              <div style={styles.resultValue}>
                {quiz.passClear !== undefined ? (quiz.passClear ? '✅ Passed' : '❌ Not Passed') : '—'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export const App = () => {
  const initialMockChains = useRef<Readonly<Record<number, string>>>({ 31337: "http://localhost:8545" });
  return (
    <MetaMaskProvider>
      <MetaMaskEthersSignerProvider initialMockChains={initialMockChains.current}>
        <AppInner />
      </MetaMaskEthersSignerProvider>
    </MetaMaskProvider>
  );
};


