module contracts::guest_book;

// imports
use sui::event;
use sui::clock;

// possible errors
const ENameEmptyOrTooLong: u64 = 1;
const EMessageEmptyOrTooLong: u64 = 2;

// constants
const MAX_NAME_LENGTH: u64 = 24;
const MAX_MESSAGE_LENGTH: u64 = 128;

// guest book entry
public struct Entry has copy, drop, store {
  name: vector<u8>,
  message: vector<u8>,
  timestamp: u64,
}

// guest book entry added event
public struct EntryAdded has copy, drop, store {
  name: vector<u8>,
  message: vector<u8>,
  timestamp: u64,
}

// guest book itself
public struct GuestBook has key {
  id: UID,
  entries: vector<Entry>,
}

// init module
fun init(ctx: &mut TxContext) {
  let gb = GuestBook {
    id: object::new(ctx),
    entries: vector::empty<Entry>(),
  };

  transfer::share_object(gb);
}

// validate and add entry
public fun add_entry(
  gb: &mut GuestBook,
  clock: &clock::Clock,
  name: vector<u8>,
  message: vector<u8>,
  _ctx: &mut TxContext
) {
  validate_name(&name);
  validate_message(&message);

  let now = clock.timestamp_ms();
  let entry = Entry { name: name, message: message, timestamp: now };
  let name_ref = entry.name;
  let message_ref = entry.message;
  let timestamp_ref = entry.timestamp;

  vector::push_back(&mut gb.entries, entry);

  event::emit(EntryAdded {
    name: name_ref,
    message: message_ref,
    timestamp: timestamp_ref,
  });
}

// validation functions

// name - 1-MAX_NAME_LENGTH symbols
fun validate_name(name: &vector<u8>) {
  let n = vector::length(name);

  assert!(n > 0 && n <= MAX_NAME_LENGTH, ENameEmptyOrTooLong);
}

// message - 1-MAX_MESSAGE_LENGTH symbols
fun validate_message(msg: &vector<u8>) {
  let m = vector::length(msg);

  assert!(m > 0 && m <= MAX_MESSAGE_LENGTH, EMessageEmptyOrTooLong);
}

// helpers

// get entries count
#[test_only]
public fun len(gb: &GuestBook): u64 {
  vector::length(&gb.entries)
}

// borrow entry from gb
#[test_only]
public fun borrow_entry(gb: &GuestBook, idx: u64): &Entry {
  vector::borrow(&gb.entries, idx)
}

// get entry name field ref
#[test_only]
public fun entry_name_ref(e: &Entry): &vector<u8> { &e.name }

// get entry message field ref
#[test_only]
public fun entry_message_ref(e: &Entry): &vector<u8> { &e.message }

// create private guest book
#[test_only]
public fun create_guest_book(ctx: &mut TxContext): GuestBook {
  let gb = GuestBook {
    id: object::new(ctx),
    entries: vector::empty<Entry>(),
  };

  gb
}

// add entry with timestamp
#[test_only]
public fun add_entry_with_ts(
  gb: &mut GuestBook,
  name: vector<u8>,
  message: vector<u8>,
  ts_ms: u64,
  _ctx: &mut TxContext,
) {
  validate_name(&name);
  validate_message(&message);

  let entry = Entry { name, message, timestamp: ts_ms };
  vector::push_back(&mut gb.entries, entry);
}

// drop storage
#[test_only]
public fun drop(gb: GuestBook) {
  let GuestBook { id: id, entries: _ } = gb;

  id.delete();
}
