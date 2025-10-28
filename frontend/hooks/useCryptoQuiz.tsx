"use client";

import { ethers } from "ethers";
import { useCallback, useMemo, useRef, useState } from "react";
import { FhevmInstance } from "@/fhevm/fhevmTypes";
import { GenericStringStorage } from "@/fhevm/GenericStringStorage";
import { FhevmDecryptionSignature } from "@/fhevm/FhevmDecryptionSignature";
import { CryptoQuizAddresses } from "@/abi/CryptoQuizAddresses";
import { CryptoQuizABI } from "@/abi/CryptoQuizABI";

type ClearValueType<T> = { handle: string; clear: T };

export const useCryptoQuiz = (parameters: {
  instance: FhevmInstance | undefined;
  storage: GenericStringStorage;
  chainId: number | undefined;
  ethersSigner: ethers.JsonRpcSigner | undefined;
  ethersReadonlyProvider: ethers.ContractRunner | undefined;
  sameChain: React.RefObject<(chainId: number | undefined) => boolean>;
  sameSigner: React.RefObject<(ethersSigner: ethers.JsonRpcSigner | undefined) => boolean>;
}) => {
  const { instance, storage, chainId, ethersSigner, ethersReadonlyProvider, sameChain, sameSigner } = parameters;

  const [message, setMessage] = useState<string>("");
  const [scoreHandle, setScoreHandle] = useState<string | undefined>(undefined);
  const [passHandle, setPassHandle] = useState<string | undefined>(undefined);
  const [scoreClear, setScoreClear] = useState<number | undefined>(undefined);
  const [passClear, setPassClear] = useState<boolean | undefined>(undefined);
  const isSubmittingRef = useRef<boolean>(false);
  const isEvaluatingRef = useRef<boolean>(false);
  const isDecryptingRef = useRef<boolean>(false);

  const info = useMemo(() => {
    if (!chainId) return { abi: CryptoQuizABI.abi } as const;
    const entry = CryptoQuizAddresses[chainId.toString() as keyof typeof CryptoQuizAddresses];
    if (!("address" in entry) || entry.address === ethers.ZeroAddress) return { abi: CryptoQuizABI.abi, chainId } as const;
    return { address: entry.address as `0x${string}`, chainId: entry.chainId ?? chainId, chainName: entry?.chainName, abi: CryptoQuizABI.abi } as const;
  }, [chainId]);

  const isDeployed = useMemo(() => Boolean((info as any).address) && (info as any).address !== ethers.ZeroAddress, [info]);

  const canSubmit = useCallback((localScore: number) => {
    return Boolean((info as any).address && instance && ethersSigner && !isSubmittingRef.current && localScore >= 0);
  }, [info, instance, ethersSigner]);

  const refreshHandles = useCallback(async (quizId: number) => {
    if (!ethersSigner || !(info as any).address) return;
    const contract = new ethers.Contract((info as any).address, info.abi, ethersSigner);
    const [score, pass] = await Promise.all([ contract.getMyScore(quizId), contract.getMyPass(quizId) ]);
    setScoreHandle(score); setPassHandle(pass);
  }, [ethersSigner, info]);

  const submitScore = useCallback(async (quizId: number, localScore: number) => {
    if (!canSubmit(localScore)) return;
    const thisAddress = (info as any).address as `0x${string}`;
    const thisSigner = ethersSigner!;
    const thisInstance = instance!;
    isSubmittingRef.current = true; setMessage("🔐 Encrypting your score securely...");
    try {
      const input = thisInstance.createEncryptedInput(thisAddress, thisSigner.address);
      input.add32(localScore);
      const enc = await input.encrypt();
      setMessage("📤 Submitting your encrypted score to the blockchain...");
      const contract = new ethers.Contract(thisAddress, info.abi, thisSigner);
      const tx: ethers.TransactionResponse = await contract.submitScore(quizId, enc.handles[0], enc.inputProof);
      await tx.wait();
      await refreshHandles(quizId);
      setMessage("✅ Your score has been successfully submitted!");
    } catch (e) { setMessage("❌ Submission failed: " + (e as Error).message); }
    finally { isSubmittingRef.current = false; }
  }, [canSubmit, info, ethersSigner, instance, refreshHandles]);

  const canEvaluate = useCallback((quizId: number) => Boolean((info as any).address && ethersSigner && !isEvaluatingRef.current), [info, ethersSigner]);
  const evaluatePass = useCallback(async (quizId: number) => {
    if (!canEvaluate(quizId)) return;
    isEvaluatingRef.current = true; setMessage("⚙️ Evaluating your pass status...");
    try {
      const contract = new ethers.Contract((info as any).address, info.abi, ethersSigner!);
      const tx: ethers.TransactionResponse = await contract.evaluatePass(quizId);
      await tx.wait();
      await refreshHandles(quizId);
      setMessage("✅ Pass status has been successfully evaluated!");
    } catch (e) { setMessage("❌ Evaluation failed: " + (e as Error).message); }
    finally { isEvaluatingRef.current = false; }
  }, [canEvaluate, info, ethersSigner, refreshHandles]);

  const canDecryptScore = useCallback((quizId: number) => Boolean((info as any).address && instance && ethersSigner && ethersReadonlyProvider && !isDecryptingRef.current), [info, instance, ethersSigner, ethersReadonlyProvider]);
  const canDecryptPass = canDecryptScore;

  

  const decryptScore = useCallback(async (quizId: number) => {
    if (!canDecryptScore(quizId) || !scoreHandle || scoreHandle === ethers.ZeroHash) return;
    isDecryptingRef.current = true; setMessage("🔓 Decrypting your score...");
    try {
      const sig = await FhevmDecryptionSignature.loadOrSign(instance!, [(info as any).address], ethersSigner!, storage);
      if (!sig) { setMessage("❌ Unable to generate decryption signature. Please try again."); return; }
      const res = await instance!.userDecrypt([{ handle: scoreHandle, contractAddress: (info as any).address }], sig.privateKey, sig.publicKey, sig.signature, sig.contractAddresses, sig.userAddress, sig.startTimestamp, sig.durationDays);
      setScoreClear(Number(res[scoreHandle]));
      setMessage("✅ Your score has been successfully decrypted!");
    } finally { isDecryptingRef.current = false; }
  }, [canDecryptScore, scoreHandle, info, instance, ethersSigner, storage]);

  const decryptPass = useCallback(async (quizId: number) => {
    if (!canDecryptPass(quizId) || !passHandle || passHandle === ethers.ZeroHash) return;
    isDecryptingRef.current = true; setMessage("🔓 Decrypting your pass status...");
    try {
      const sig = await FhevmDecryptionSignature.loadOrSign(instance!, [(info as any).address], ethersSigner!, storage);
      if (!sig) { setMessage("❌ Unable to generate decryption signature. Please try again."); return; }
      const res = await instance!.userDecrypt([{ handle: passHandle, contractAddress: (info as any).address }], sig.privateKey, sig.publicKey, sig.signature, sig.contractAddresses, sig.userAddress, sig.startTimestamp, sig.durationDays);
      const val = res[passHandle] as string | bigint | boolean;
      const pass = val === true || val === 1n || val === "1" || (typeof val === "string" && val.toLowerCase() === "true");
      setPassClear(pass);
      setMessage("✅ Your pass status has been successfully decrypted!");
    } finally { isDecryptingRef.current = false; }
  }, [canDecryptPass, passHandle, info, instance, ethersSigner, storage]);

  return {
    contractAddress: (info as any).address as `0x${string}` | undefined,
    isDeployed,
    canSubmit,
    submitScore,
    canEvaluate,
    evaluatePass,
    canDecryptScore,
    canDecryptPass,
    decryptScore,
    decryptPass,
    refreshHandles,
    scoreHandle,
    passHandle,
    scoreClear,
    passClear,
    message,
  };
};


