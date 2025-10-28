import type { FhevmInstance, FhevmInstanceConfig, DecryptedResults, HandleContractPair } from "../../fhevmTypes";

type CreateParams = { rpcUrl: string; chainId: number; metadata: { ACLAddress: `0x${string}`; InputVerifierAddress: `0x${string}`; KMSVerifierAddress: `0x${string}`; } };

class MockFhevmInstance implements FhevmInstance {
  #config: FhevmInstanceConfig;
  constructor(config: FhevmInstanceConfig) { this.#config = config; }
  getPublicKey(): { publicKeyId: string; publicKey: Uint8Array } | null {
    return { publicKeyId: "mock-public-key-id", publicKey: new Uint8Array([1, 2, 3]) };
  }
  getPublicParams(_bits?: number): { publicParamsId: string; publicParams: Uint8Array } | null {
    return { publicParamsId: "mock-public-params-id", publicParams: new Uint8Array([4, 5, 6]) };
  }
  generateKeypair(): { publicKey: string; privateKey: string } { return { publicKey: "0xmock-pk", privateKey: "0xmock-sk" }; }
  createEncryptedInput(_contractAddress: string, _userAddress: string) {
    const handles: string[] = [];
    const ret = {
      addBool: (_v: boolean | number | bigint) => { handles.push(`0xmock-handle-${handles.length}`); return ret; },
      add8: (_v: number | bigint) => { handles.push(`0xmock-handle-${handles.length}`); return ret; },
      add16: (_v: number | bigint) => { handles.push(`0xmock-handle-${handles.length}`); return ret; },
      add32: (_v: number | bigint) => { handles.push(`0xmock-handle-${handles.length}`); return ret; },
      add64: (_v: number | bigint) => { handles.push(`0xmock-handle-${handles.length}`); return ret; },
      add128: (_v: number | bigint) => { handles.push(`0xmock-handle-${handles.length}`); return ret; },
      add256: (_v: number | bigint) => { handles.push(`0xmock-handle-${handles.length}`); return ret; },
      addAddress: (_v: string) => { handles.push(`0xmock-handle-${handles.length}`); return ret; },
      getBits: () => [32],
      encrypt: async (_options?: { auth?: unknown }) => {
        const out = handles.map((_, idx) => {
          const arr = new Uint8Array(32);
          for (let i = 0; i < 32; i++) arr[i] = ((idx + 1) * (i + 3)) & 0xff;
          return arr;
        });
        return { handles: out, inputProof: new Uint8Array([1, 2, 3, 4]) };
      },
    };
    return ret as unknown as ReturnType<FhevmInstance["createEncryptedInput"]>;
  }
  createEIP712(publicKey: string, contractAddresses: string[], startTimestamp: number | string, durationDays: number | string): ReturnType<FhevmInstance["createEIP712"]> {
    const eip712 = {
      domain: { name: "FHEVM", version: "1", chainId: this.#config.chainId ?? 31337, verifyingContract: String(contractAddresses[0] ?? "0x0000000000000000000000000000000000000000") },
      primaryType: "UserDecryptRequestVerification",
      message: { userAddress: publicKey, startTimestamp, durationDays, contractAddresses },
      types: { UserDecryptRequestVerification: [
        { name: "userAddress", type: "address" },
        { name: "startTimestamp", type: "uint256" },
        { name: "durationDays", type: "uint256" },
        { name: "contractAddresses", type: "address[]" },
      ] },
    } as any;
    return eip712;
  }
  async userDecrypt(pairs: HandleContractPair[], _privateKey: string, _publicKey: string, _signature: string, _contractAddresses: string[], _userAddress: string, _startTs: string | number, _durationDays: string | number): Promise<DecryptedResults> {
    const out: Record<string, bigint | boolean | string> = {};
    for (const p of pairs) {
      const key = typeof p.handle === "string" ? p.handle : `0x${Buffer.from(p.handle).toString("hex")}`;
      out[key] = 0n;
    }
    return out;
  }
  async publicDecrypt(_handles: (string | Uint8Array)[]): Promise<DecryptedResults> { return {}; }
}

export async function fhevmMockCreateInstance(params: CreateParams): Promise<FhevmInstance> {
  const { chainId, metadata, rpcUrl } = params;
  const config: FhevmInstanceConfig = {
    network: rpcUrl,
    chainId,
    aclContractAddress: metadata.ACLAddress,
    inputVerifierContractAddress: metadata.InputVerifierAddress,
    kmsContractAddress: metadata.KMSVerifierAddress,
    verifyingContractAddressDecryption: metadata.KMSVerifierAddress,
    verifyingContractAddressInputVerification: metadata.InputVerifierAddress,
    gatewayChainId: chainId,
  } as unknown as FhevmInstanceConfig;
  return new MockFhevmInstance(config);
}


