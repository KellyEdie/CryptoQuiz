// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint32, euint64, ebool, externalEuint32} from "@fhevm/solidity/lib/FHE.sol";
import {SepoliaConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// @title CryptoQuiz — Privacy-preserving quiz using Zama FHEVM
/// @notice Stores encrypted scores per quiz and evaluates pass/fail on ciphertexts. Follows official template patterns.
contract CryptoQuiz is SepoliaConfig {
    /// @dev Encrypted student score per (student => quizId)
    mapping(address => mapping(uint256 => euint32)) private _scores;

    /// @dev Encrypted pass flag per (student => quizId)
    mapping(address => mapping(uint256 => ebool)) private _passed;

    /// @dev Public threshold in plaintext (0..100 or 0..1000 configurable)
    uint32 public passThreshold;

    event ScoreSubmitted(address indexed student, uint256 indexed quizId);
    event PassEvaluated(address indexed student, uint256 indexed quizId, bool passed);

    constructor(uint32 _threshold) {
        passThreshold = _threshold;
    }

    /// @notice Submit encrypted score for a quiz.
    /// @param quizId quiz identifier
    /// @param encScore encrypted score handle from frontend
    /// @param inputProof zk-proof for encrypted input
    function submitScore(
        uint256 quizId,
        externalEuint32 encScore,
        bytes calldata inputProof
    ) external {
        euint32 score = FHE.fromExternal(encScore, inputProof);

        _scores[msg.sender][quizId] = score;

        // Access control: allow contract and sender to decrypt the stored score
        FHE.allowThis(score);
        FHE.allow(score, msg.sender);

        emit ScoreSubmitted(msg.sender, quizId);
    }

    /// @notice Compute pass/fail on ciphertext without revealing the score. Stores encrypted boolean for user.
    /// @param quizId quiz identifier
    function evaluatePass(uint256 quizId) external {
        euint32 score = _scores[msg.sender][quizId];

        // Compare encrypted score with plaintext threshold
        ebool isPass = FHE.ge(score, FHE.asEuint32(passThreshold));

        _passed[msg.sender][quizId] = isPass;

        // allow decrypting the pass flag to the user and the contract
        FHE.allowThis(isPass);
        FHE.allow(isPass, msg.sender);

        emit PassEvaluated(msg.sender, quizId, false);
    }

    /// @notice Return encrypted score handle for the caller and quizId (for local decryption via Relayer SDK)
    function getMyScore(uint256 quizId) external view returns (euint32) {
        return _scores[msg.sender][quizId];
    }

    /// @notice Return encrypted pass flag handle for the caller and quizId
    function getMyPass(uint256 quizId) external view returns (ebool) {
        return _passed[msg.sender][quizId];
    }

    // Intentionally no on-chain decryption helper; users should decrypt off-chain using Relayer SDK.
}


