"use client";

declare global {
  interface Window {
    ethereum?: any;
  }
}

import { useEffect, useState } from "react";
import { ethers } from "ethers";

import { getSigner, getProvider } from "../lib/web3";
import { getContract, contractAddress } from "../lib/contract";

export default function Home() {
  const [account, setAccount] = useState("");
  const [amount, setAmount] = useState("");
  const [balance, setBalance] = useState("0");
  const [loading, setLoading] = useState(false);

  async function connectWallet() {
  try {
    if (!window.ethereum) {
      alert("Install MetaMask");
      return;
    }

    await window.ethereum.request({
      method: "eth_requestAccounts",
    });

    const provider = await getProvider();

    const network = await provider.getNetwork();

    if (Number(network.chainId) !== 11155111) {
      alert("Please switch to Sepolia network");
      return;
    }

    const signer = await provider.getSigner();

    const address = await signer.getAddress();

    setAccount(address);
  } catch (err) {
    console.error(err);
  }
}

  async function loadBalance() {
    try {
      const provider = getProvider();

      const contractBalance = await provider.getBalance(
        contractAddress
      );

      setBalance(
        ethers.formatEther(contractBalance)
      );
    } catch (err: any) {
  console.error(err);

  if (err.reason) {
    alert(err.reason);
  } else if (err.message) {
    alert(err.message);
  } else {
    alert("Transaction failed");
  }
}
  }

  async function fund() {
    try {
      setLoading(true);

      const signer = await getSigner();
      const contract = await getContract(signer);

      const tx = await contract.fund({
        value: ethers.parseEther(amount),
      });

      await tx.wait();

      setAmount("");

      await loadBalance();

      alert("Funding successful");
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function withdraw() {
    try {
      setLoading(true);

      const signer = await getSigner();
      const contract = await getContract(signer);

      const tx = await contract.withdraw();

      await tx.wait();

      await loadBalance();

      alert("Withdraw successful");
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
  loadBalance();

  if (window.ethereum) {
    window.ethereum.on("accountsChanged", () => {
      window.location.reload();
    });

    window.ethereum.on("chainChanged", () => {
      window.location.reload();
    });
  }
}, []);

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center">
      <div className="bg-zinc-900 p-8 rounded-2xl w-[420px] space-y-6 shadow-2xl">
        <h1 className="text-3xl font-bold">
          FundMe Dashboard
        </h1>

        <button
          onClick={connectWallet}
          className="w-full bg-blue-600 py-3 rounded-xl"
        >
          {account
            ? `${account.slice(0, 6)}...${account.slice(-4)}`
            : "Connect Wallet"}
        </button>

        <p className="text-zinc-400">
          Decentralized crowdfunding protocol
        </p>

        <div className="bg-zinc-800 p-4 rounded-xl">
          <p className="text-zinc-400 text-sm">
            Contract Balance
          </p>

          <p className="text-2xl font-bold">
            {balance} ETH
          </p>
        </div>

        <input
          type="text"
          placeholder="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full p-3 rounded-xl bg-zinc-800 outline-none"
        />

        <button
          onClick={fund}
          disabled={loading || !account}
          className="w-full bg-green-600 py-3 rounded-xl hover:opacity-90 transition"
        >
          {loading ? "Processing..." : "Fund"}
        </button>

        <button
          onClick={withdraw}
          disabled={loading || !account}
          className="w-full bg-green-600 py-3 rounded-xl hover:opacity-90 transition"
        >
          {loading ? "Processing..." : "Withdraw"}
        </button>
      </div>
    </main>
  );
}