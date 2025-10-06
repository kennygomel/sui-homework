#[test_only]
module contracts::faucet_tests;

// imports
use sui::test_scenario as ts;
use contracts::faucet;

// constants
const ADDRESS_A: address = @0x123;
const ADDRESS_B: address = @0x234;

// init storage but don't share
fun init_for_tests(scenario: &mut ts::Scenario): faucet::Storage {
  let ctx = ts::ctx(scenario);

  faucet::create(ctx)
}

#[test]
fun claim_and_check_ok() {
  let mut scenario = ts::begin(ADDRESS_A);
  let mut storage = init_for_tests(&mut scenario);
  let ctx = ts::ctx(&mut scenario);

  faucet::claim(&mut storage, ctx);

  assert!(faucet::has_claimed(&storage, ctx), 0);

  faucet::drop(storage);

  ts::end(scenario);
}

#[test]
fun claim_twice_from_different_senders_ok() {
  let mut scenario = ts::begin(ADDRESS_A);
  let mut storage = init_for_tests(&mut scenario);
  let ctx_a = ts::ctx(&mut scenario);

  faucet::claim(&mut storage, ctx_a);

  assert!(faucet::has_claimed(&storage, ctx_a), 0);

  ts::next_tx(&mut scenario, ADDRESS_B);

  let ctx_b = ts::ctx(&mut scenario);

  faucet::claim(&mut storage, ctx_b);

  assert!(faucet::has_claimed(&storage, ctx_b), 1);

  faucet::drop(storage);

  ts::end(scenario);
}

#[test, expected_failure(abort_code = faucet::EAlreadyClaimed)]
fun claim_twice_from_one_sender_fail() {
  let mut scenario = ts::begin(ADDRESS_A);
  let mut storage = init_for_tests(&mut scenario);

  let ctx_a = ts::ctx(&mut scenario);

  faucet::claim(&mut storage, ctx_a);

  let ctx_b = ts::ctx(&mut scenario);

  faucet::claim(&mut storage, ctx_b);

  faucet::drop(storage);

  ts::end(scenario);
}
