import struct
import os
import shutil

def build_pe_executable(output_path, is_bin_folder=False):
    rva_rdata = 0x2000
    
    desc_kernel32_rva = rva_rdata + 0x00
    desc_shell32_rva  = rva_rdata + 0x14
    desc_null_rva     = rva_rdata + 0x28
    
    kernel32_iat_rva  = rva_rdata + 0x3C
    shell32_iat_rva   = rva_rdata + 0x48
    
    name_kernel32_rva = rva_rdata + 0x50
    name_shell32_rva  = rva_rdata + 0x60
    
    hint_getmodule_rva = rva_rdata + 0x70
    hint_exitproc_rva  = rva_rdata + 0x88
    hint_shellexec_rva = rva_rdata + 0x98
    
    str_open_rva       = rva_rdata + 0xB0
    
    # Target relative file path
    if is_bin_folder:
        target_path_str = b"index.html\x00"
    else:
        target_path_str = b"bin\\index.html\x00"
        
    str_target_rva     = rva_rdata + 0xB8
    
    # Data buffer for .rdata (0x200 raw data)
    rdata = bytearray(0x200)
    
    # 1. Descriptors
    struct.pack_into('<IIIII', rdata, 0x00, kernel32_iat_rva, 0, 0, name_kernel32_rva, kernel32_iat_rva)
    struct.pack_into('<IIIII', rdata, 0x14, shell32_iat_rva, 0, 0, name_shell32_rva, shell32_iat_rva)
    
    # 2. IATs
    struct.pack_into('<III', rdata, 0x3C, hint_getmodule_rva, hint_exitproc_rva, 0)
    struct.pack_into('<II', rdata, 0x48, hint_shellexec_rva, 0)
    
    # 3. DLL Names
    rdata[0x50:0x50+len(b"KERNEL32.dll\x00")] = b"KERNEL32.dll\x00"
    rdata[0x60:0x60+len(b"SHELL32.dll\x00")] = b"SHELL32.dll\x00"
    
    # 4. Hint Names (WORD hint + ASCIIZ)
    struct.pack_into('<H', rdata, 0x70, 0)
    rdata[0x72:0x72+len(b"GetModuleFileNameA\x00")] = b"GetModuleFileNameA\x00"
    
    struct.pack_into('<H', rdata, 0x88, 0)
    rdata[0x8A:0x8A+len(b"ExitProcess\x00")] = b"ExitProcess\x00"
    
    struct.pack_into('<H', rdata, 0x98, 0)
    rdata[0x9A:0x9A+len(b"ShellExecuteA\x00")] = b"ShellExecuteA\x00"
    
    # 5. Static Strings
    rdata[0xB0:0xB0+len(b"open\x00")] = b"open\x00"
    rdata[0xB8:0xB8+len(target_path_str)] = target_path_str
    
    # Addresses of imported functions (IAT entries in memory)
    iat_exitproc_addr  = 0x00400000 + kernel32_iat_rva + 4    # 0x00402040
    iat_shellexec_addr = 0x00400000 + shell32_iat_rva         # 0x00402048
    
    addr_str_open      = 0x00400000 + str_open_rva            # 0x004020B0
    addr_str_target    = 0x00400000 + str_target_rva          # 0x004020B8
    
    # Machine code:
    code = bytearray()
    code += b'\x81\xEC\x00\x02\x00\x00'                     # sub esp, 512
    code += b'\x6A\x01'                                     # push 1 (SW_SHOWNORMAL)
    code += b'\x6A\x00'                                     # push 0 (lpDirectory)
    code += b'\x6A\x00'                                     # push 0 (lpParameters)
    code += b'\x68' + struct.pack('<I', addr_str_target)    # push addr_str_target
    code += b'\x68' + struct.pack('<I', addr_str_open)      # push addr_str_open
    code += b'\x6A\x00'                                     # push 0 (hwnd)
    code += b'\xFF\x15' + struct.pack('<I', iat_shellexec_addr) # call [ShellExecuteA]
    code += b'\x6A\x00'                                     # push 0 (ExitCode)
    code += b'\xFF\x15' + struct.pack('<I', iat_exitproc_addr)  # call [ExitProcess]
    code += b'\xC3'                                         # ret
    
    text = bytearray(0x200)
    text[0:len(code)] = code
    
    # Build Headers (0x200 bytes total)
    headers = bytearray(0x200)
    
    # DOS Header
    struct.pack_into('<H', headers, 0x00, 0x5A4D)           # e_magic = MZ
    struct.pack_into('<I', headers, 0x3C, 0x80)             # e_lfanew = 0x80
    
    # DOS Stub
    stub = b"\x0e\x1f\xba\x0e\x00\xb4\x09\xcd\x21\xb8\x01\x4c\xcd\x21This program cannot be run in DOS mode.\r\r\n$\x00\x00\x00\x00\x00\x00\x00"
    headers[0x40:0x40+len(stub)] = stub
    
    # PE Header at 0x80
    struct.pack_into('<I', headers, 0x80, 0x00004550)       # PE\0\0
    
    # COFF File Header (20 bytes at 0x84)
    struct.pack_into('<HHIIIHH', headers, 0x84, 0x014C, 2, 0, 0, 0, 224, 0x0122)
    
    # Optional Header (224 bytes at 0x98)
    opt_offset = 0x98
    opt_fmt = '<HBBIIIIIIIIIHHHHHHIIIIHHIIIIII' # exactly 30 fields
    struct.pack_into(opt_fmt, headers, opt_offset,
        0x010B,       # Magic (PE32)
        14, 0,        # Linker Version
        0x200,        # SizeOfCode
        0x200,        # SizeOfInitializedData
        0,            # SizeOfUninitializedData
        0x1000,       # AddressOfEntryPoint (.text RVA)
        0x1000,       # BaseOfCode
        0x2000,       # BaseOfData
        0x00400000,   # ImageBase
        0x1000,       # SectionAlignment (4096)
        0x200,        # FileAlignment (512)
        5, 1,         # OS Version (5.1 = Windows XP/7/10/11)
        1, 0,         # Image Version
        5, 1,         # Subsystem Version
        0,            # Win32VersionValue
        0x3000,       # SizeOfImage
        0x200,        # SizeOfHeaders
        0,            # Checksum
        2,            # Subsystem: 2 = IMAGE_SUBSYSTEM_WINDOWS_GUI (No console window)
        0x8140,       # DllCharacteristics: DYNAMIC_BASE | NX_COMPAT | TERMINAL_SERVER_AWARE
        0x100000,     # SizeOfStackReserve
        0x1000,       # SizeOfStackCommit
        0x100000,     # SizeOfHeapReserve
        0x1000,       # SizeOfHeapCommit
        0,            # LoaderFlags
        16            # NumberOfRvaAndSizes
    )
    
    # Data Directories (Entry 1 = Import Table: RVA 0x2000, Size 0x200)
    struct.pack_into('<II', headers, opt_offset + 96 + 8, 0x2000, 0x200)
    
    # Section Header 1: .text (40 bytes at 0x178)
    sec1_offset = 0x178
    headers[sec1_offset:sec1_offset+5] = b".text"
    struct.pack_into('<IIIIIIHHI', headers, sec1_offset+8,
        0x200,        # VirtualSize
        0x1000,       # VirtualAddress
        0x200,        # SizeOfRawData
        0x200,        # PointerToRawData (file offset)
        0, 0, 0, 0,
        0x60000020    # Characteristics: CODE | EXECUTE | READ
    )
    
    # Section Header 2: .rdata (40 bytes at 0x1A0)
    sec2_offset = 0x1A0
    headers[sec2_offset:sec2_offset+6] = b".rdata"
    struct.pack_into('<IIIIIIHHI', headers, sec2_offset+8,
        0x200,        # VirtualSize
        0x2000,       # VirtualAddress
        0x200,        # SizeOfRawData
        0x400,        # PointerToRawData (file offset)
        0, 0, 0, 0,
        0x40000040    # Characteristics: INITIALIZED_DATA | READ
    )
    
    pe_bytes = headers + text + rdata
    
    os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)
    with open(output_path, 'wb') as f:
        f.write(pe_bytes)
        
    print(f"Generated Windows PE executable: {output_path} ({len(pe_bytes)} bytes)")

if __name__ == "__main__":
    # Generate root executable
    build_pe_executable("PadronAfiliados.exe", is_bin_folder=False)
    
    # Prepare bin directory with all production files
    os.makedirs("bin", exist_ok=True)
    
    # Generate bin executable
    build_pe_executable("bin/PadronAfiliados.exe", is_bin_folder=True)
    
    # Copy dist contents into bin
    if os.path.exists("dist"):
        for item in os.listdir("dist"):
            s = os.path.join("dist", item)
            d = os.path.join("bin", item)
            if os.path.isdir(s):
                if os.path.exists(d):
                    shutil.rmtree(d)
                shutil.copytree(s, d)
            else:
                shutil.copy2(s, d)
        print("Copied all compiled assets into bin/ folder successfully.")
